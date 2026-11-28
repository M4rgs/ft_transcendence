
package app.controller;

import app.entity.ApiKey;
import app.repository.ApiKeyRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@RestController
@RequestMapping("/internal/api-keys")
@Tag(name = "API Key Management", description = "Server-side key administration; never expose the management secret to clients")
@SecurityRequirement(name = "ManagementSecretAuth")
public class ApiKeyController {

    private final ApiKeyRepository repository;
    private final String managementSecret;
    private final SecureRandom random = new SecureRandom();

    public ApiKeyController(
            ApiKeyRepository repository,
            @Value("${management.api-key-secret}") String managementSecret) {
        this.repository = repository;
        this.managementSecret = managementSecret;
    }

    private void validateSecret(String secret) {
        if (secret == null || !MessageDigest.isEqual(
                secret.getBytes(StandardCharsets.UTF_8),
                managementSecret.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
    }

    private String generateKey() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashKey(String key) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        return HexFormat.of().formatHex(
                digest.digest(key.getBytes(StandardCharsets.UTF_8)));
    }

    @PostMapping
        @Operation(
            summary = "Create an API key",
            description = "Requires X-Management-Secret. The raw X-API-Key value is returned only in this response; "
                + "store it securely. Supply companyId to authorize project access for that company.")
        @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Key created; raw key is shown once", content = @Content(
                mediaType = "application/json", schema = @Schema(implementation = CreateKeyResponse.class),
                examples = @ExampleObject(value = "{\"id\":\"7b2f3dd2-5d4c-4c48-b0d8-c7a393578a92\",\"name\":\"integration-client\",\"companyId\":42,\"apiKey\":\"generated-key-shown-once\"}"))),
            @ApiResponse(responseCode = "400", description = "Name is required"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid management secret"),
            @ApiResponse(responseCode = "500", description = "Key could not be stored")
        })
    public Mono<ResponseEntity<Object>> createKey(
            @RequestHeader(value = "X-Management-Secret", required = false) String secret,
            @RequestBody
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Set companyId to the existing company that will own project operations. Omit or null it for a key without project access.",
                required = true,
                content = @Content(mediaType = "application/json", schema = @Schema(implementation = CreateKeyRequest.class),
                    examples = @ExampleObject(name = "Company-scoped key", value = "{\"name\":\"integration-client\",\"companyId\":42}")))
            CreateKeyRequest request) {

        validateSecret(secret);

        if (request.name() == null || request.name().isBlank()) {
            return Mono.error(new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required"));
        }

        String key = generateKey();
        String id = UUID.randomUUID().toString();

        try {
            String hash = hashKey(key);

            return Mono.fromCallable(() -> {
                ApiKey apiKey = new ApiKey();
                apiKey.setId(id);
                apiKey.setName(request.name());
                apiKey.setKeyHash(hash);
                apiKey.setCompanyId(request.companyId());
                apiKey.setActive(true);

                repository.save(apiKey);

                return ResponseEntity.status(HttpStatus.CREATED)
                    .body((Object) new CreateKeyResponse(id, request.name(), request.companyId(), key));
            }).subscribeOn(Schedulers.boundedElastic());

        } catch (Exception e) {
            return Mono.error(e);
        }
    }

    @GetMapping
        @Operation(summary = "List API key metadata", description = "Raw API keys are never returned by this endpoint.")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Key metadata returned"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid management secret"),
            @ApiResponse(responseCode = "500", description = "Key metadata could not be read")
        })
    public Flux<ApiKeyResponse> listKeys(
            @RequestHeader(value = "X-Management-Secret", required = false) String secret) {

        validateSecret(secret);

        return Mono.fromCallable(() -> repository.findAll())
                .subscribeOn(Schedulers.boundedElastic())
                .flatMapMany(Flux::fromIterable)
                .map(apiKey -> new ApiKeyResponse(
                        apiKey.getId(),
                        apiKey.getName(),
                        apiKey.getCompanyId(),
                        apiKey.isActive(),
                        apiKey.getCreatedAt()));
    }

    @PatchMapping("/{id}/deactivate")
        @Operation(summary = "Deactivate an API key")
        @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Key deactivated"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid management secret"),
            @ApiResponse(responseCode = "404", description = "Key not found")
        })
    public Mono<ResponseEntity<Void>> deactivateKey(
            @RequestHeader(value = "X-Management-Secret", required = false) String secret,
            @PathVariable String id) {

        validateSecret(secret);
        return updateStatus(id, false);
    }

    @PatchMapping("/{id}/activate")
        @Operation(summary = "Activate an API key")
        @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Key activated"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid management secret"),
            @ApiResponse(responseCode = "404", description = "Key not found")
        })
    public Mono<ResponseEntity<Void>> activateKey(
            @RequestHeader(value = "X-Management-Secret", required = false) String secret,
            @PathVariable String id) {

        validateSecret(secret);
        return updateStatus(id, true);
    }

    private Mono<ResponseEntity<Void>> updateStatus(String id, boolean active) {
        return Mono.fromCallable(() -> {
            ApiKey apiKey = repository.findById(id).orElse(null);

            if (apiKey == null) {
                return ResponseEntity.notFound().<Void>build();
            }

            apiKey.setActive(active);
            repository.save(apiKey);

            return ResponseEntity.noContent().<Void>build();
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @DeleteMapping("/{id}")
        @Operation(summary = "Revoke an API key permanently")
        @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Key revoked"),
            @ApiResponse(responseCode = "401", description = "Missing or invalid management secret"),
            @ApiResponse(responseCode = "404", description = "Key not found")
        })
    public Mono<ResponseEntity<Void>> revokeKey(
            @RequestHeader(value = "X-Management-Secret", required = false) String secret,
            @PathVariable String id) {

        validateSecret(secret);

        return Mono.fromCallable(() -> {
            if (!repository.existsById(id)) {
                return ResponseEntity.notFound().<Void>build();
            }

            repository.deleteById(id);
            return ResponseEntity.noContent().<Void>build();
        }).subscribeOn(Schedulers.boundedElastic());
    }

    public record CreateKeyRequest(String name, Long companyId) {}

    public record CreateKeyResponse(String id, String name, Long companyId, String apiKey) {}

    public record ApiKeyResponse(
            String id,
            String name,
            Long companyId,
            boolean active,
            LocalDateTime createdAt) {}
}
