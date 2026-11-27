package app.controller;

import app.service.CompanyApiTokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;

import static org.springframework.http.HttpStatus.FORBIDDEN;

@RestController
@RequestMapping("/api/v1/projects")
@Tag(name = "Company Projects", description = "CRUD access to the authenticated API key owner's projects")
@SecurityRequirement(name = "ApiKeyAuth")
public class PublicProjectsController {

    private static final String PROJECTS_URI = "http://company-service:8892/api/company/projects";

    private final WebClient webClient;
    private final CompanyApiTokenService tokenService;

    public PublicProjectsController(WebClient.Builder webClientBuilder, CompanyApiTokenService tokenService) {
        this.webClient = webClientBuilder.build();
        this.tokenService = tokenService;
    }

    @GetMapping
        @Operation(
            summary = "List the API key owner's projects",
            description = "Returns projects owned by the company associated with X-API-Key. Projects belonging "
                + "to other companies are never included.")
        @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Projects returned", content = @Content(
                mediaType = "application/json",
                array = @ArraySchema(schema = @Schema(implementation = ProjectResponse.class)))),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, or inactive API key"),
            @ApiResponse(responseCode = "403", description = "API key is not associated with a company"),
            @ApiResponse(responseCode = "429", description = "Per-key fixed-window rate limit exceeded", headers = {
                @Header(name = "X-RateLimit-Limit", description = "Maximum requests in this window", schema = @Schema(type = "integer", example = "60")),
                @Header(name = "X-RateLimit-Remaining", description = "Requests remaining in this window", schema = @Schema(type = "integer", example = "0")),
                @Header(name = "Retry-After", description = "Seconds until the next UTC-aligned window", schema = @Schema(type = "integer", example = "18"))
            }),
            @ApiResponse(responseCode = "500", description = "Unexpected gateway or company-service error"),
            @ApiResponse(responseCode = "503", description = "Rate-limit store unavailable")
        })
    public Mono<ResponseEntity<Object>> list(ServerWebExchange exchange) {
        return forward(exchange, HttpMethod.GET, PROJECTS_URI, null);
    }

    @GetMapping("/{id}")
        @Operation(
            summary = "Get one of the API key owner's projects",
            description = "A project not owned by the company associated with X-API-Key is treated as not found.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Project returned", content = @Content(
                mediaType = "application/json", schema = @Schema(implementation = ProjectResponse.class))),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, or inactive API key"),
            @ApiResponse(responseCode = "403", description = "API key is not associated with a company"),
            @ApiResponse(responseCode = "404", description = "Project not found or not owned by this company"),
            @ApiResponse(responseCode = "429", description = "Per-key fixed-window rate limit exceeded", headers = {
                @Header(name = "X-RateLimit-Limit", description = "Maximum requests in this window", schema = @Schema(type = "integer", example = "60")),
                @Header(name = "X-RateLimit-Remaining", description = "Requests remaining in this window", schema = @Schema(type = "integer", example = "0")),
                @Header(name = "Retry-After", description = "Seconds until the next UTC-aligned window", schema = @Schema(type = "integer", example = "18"))
            }),
            @ApiResponse(responseCode = "500", description = "Unexpected gateway or company-service error"),
            @ApiResponse(responseCode = "503", description = "Rate-limit store unavailable")
    })
    public Mono<ResponseEntity<Object>> get(ServerWebExchange exchange, @PathVariable Long id) {
        return forward(exchange, HttpMethod.GET, PROJECTS_URI + "/" + id, null);
    }

    @PostMapping
        @Operation(
            summary = "Create a project for the API key owner",
            description = "The owning company is derived from X-API-Key; companyId cannot be selected in the request.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Project created", content = @Content(
                mediaType = "application/json", schema = @Schema(implementation = ProjectResponse.class),
                examples = @ExampleObject(value = "{\"id\":42,\"name\":\"Apartment renovation\",\"description\":\"Kitchen and bathroom updates\",\"location\":\"Casablanca\",\"category\":\"Renovation\",\"status\":\"PLANNING\",\"budget\":15000.00,\"progress\":0,\"createdAt\":\"2026-11-26T10:00:00\",\"updatedAt\":\"2026-11-26T10:00:00\"}"))),
            @ApiResponse(responseCode = "400", description = "Invalid project request"),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, or inactive API key"),
            @ApiResponse(responseCode = "403", description = "API key is not associated with a company"),
            @ApiResponse(responseCode = "404", description = "The company associated with this key does not exist"),
            @ApiResponse(responseCode = "429", description = "Per-key fixed-window rate limit exceeded", headers = {
                @Header(name = "X-RateLimit-Limit", description = "Maximum requests in this window", schema = @Schema(type = "integer", example = "60")),
                @Header(name = "X-RateLimit-Remaining", description = "Requests remaining in this window", schema = @Schema(type = "integer", example = "0")),
                @Header(name = "Retry-After", description = "Seconds until the next UTC-aligned window", schema = @Schema(type = "integer", example = "18"))
            }),
            @ApiResponse(responseCode = "500", description = "Unexpected gateway or company-service error"),
            @ApiResponse(responseCode = "503", description = "Rate-limit store unavailable")
    })
    public Mono<ResponseEntity<Object>> create(
            ServerWebExchange exchange,
            @RequestBody
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Project fields. The company owner is taken from the API key.",
                required = true,
                content = @Content(mediaType = "application/json", schema = @Schema(implementation = ProjectRequest.class),
                    examples = @ExampleObject(name = "Create project", value = "{\"name\":\"Apartment renovation\",\"description\":\"Kitchen and bathroom updates\",\"location\":\"Casablanca\",\"category\":\"Renovation\",\"status\":\"PLANNING\",\"budget\":15000.00,\"progress\":0}")))
            ProjectRequest request) {
        return forward(exchange, HttpMethod.POST, PROJECTS_URI, request);
    }

    @PutMapping("/{id}")
        @Operation(
            summary = "Update one of the API key owner's projects",
            description = "Replaces the project fields. Only projects owned by the company associated with "
                + "X-API-Key can be updated.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Project updated", content = @Content(
                mediaType = "application/json", schema = @Schema(implementation = ProjectResponse.class),
                examples = @ExampleObject(value = "{\"id\":42,\"name\":\"Apartment renovation\",\"description\":\"Kitchen and bathroom updates\",\"location\":\"Casablanca\",\"category\":\"Renovation\",\"status\":\"IN_PROGRESS\",\"budget\":16000.00,\"progress\":25,\"createdAt\":\"2026-11-26T10:00:00\",\"updatedAt\":\"2026-11-26T11:00:00\"}"))),
            @ApiResponse(responseCode = "400", description = "Invalid project request"),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, or inactive API key"),
            @ApiResponse(responseCode = "403", description = "API key is not associated with a company"),
            @ApiResponse(responseCode = "404", description = "Project not found or not owned by this company"),
            @ApiResponse(responseCode = "429", description = "Per-key fixed-window rate limit exceeded", headers = {
                @Header(name = "X-RateLimit-Limit", description = "Maximum requests in this window", schema = @Schema(type = "integer", example = "60")),
                @Header(name = "X-RateLimit-Remaining", description = "Requests remaining in this window", schema = @Schema(type = "integer", example = "0")),
                @Header(name = "Retry-After", description = "Seconds until the next UTC-aligned window", schema = @Schema(type = "integer", example = "18"))
            }),
            @ApiResponse(responseCode = "500", description = "Unexpected gateway or company-service error"),
            @ApiResponse(responseCode = "503", description = "Rate-limit store unavailable")
    })
    public Mono<ResponseEntity<Object>> update(
            ServerWebExchange exchange,
            @PathVariable Long id,
            @RequestBody
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Replacement project fields. The company owner is taken from the API key.",
                required = true,
                content = @Content(mediaType = "application/json", schema = @Schema(implementation = ProjectRequest.class),
                    examples = @ExampleObject(name = "Update project", value = "{\"name\":\"Apartment renovation\",\"description\":\"Kitchen and bathroom updates\",\"location\":\"Casablanca\",\"category\":\"Renovation\",\"status\":\"IN_PROGRESS\",\"budget\":16000.00,\"progress\":25}")))
            ProjectRequest request) {
        return forward(exchange, HttpMethod.PUT, PROJECTS_URI + "/" + id, request);
    }

    @DeleteMapping("/{id}")
        @Operation(
            summary = "Delete one of the API key owner's projects",
            description = "Only a project owned by the company associated with X-API-Key can be deleted.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Project deleted"),
            @ApiResponse(responseCode = "401", description = "Missing, invalid, or inactive API key"),
            @ApiResponse(responseCode = "403", description = "API key is not associated with a company"),
            @ApiResponse(responseCode = "404", description = "Project not found or not owned by this company"),
            @ApiResponse(responseCode = "429", description = "Per-key fixed-window rate limit exceeded", headers = {
                @Header(name = "X-RateLimit-Limit", description = "Maximum requests in this window", schema = @Schema(type = "integer", example = "60")),
                @Header(name = "X-RateLimit-Remaining", description = "Requests remaining in this window", schema = @Schema(type = "integer", example = "0")),
                @Header(name = "Retry-After", description = "Seconds until the next UTC-aligned window", schema = @Schema(type = "integer", example = "18"))
            }),
            @ApiResponse(responseCode = "500", description = "Unexpected gateway or company-service error"),
            @ApiResponse(responseCode = "503", description = "Rate-limit store unavailable")
    })
    public Mono<ResponseEntity<Object>> delete(ServerWebExchange exchange, @PathVariable Long id) {
        return forward(exchange, HttpMethod.DELETE, PROJECTS_URI + "/" + id, null);
    }

    private Mono<ResponseEntity<Object>> forward(
            ServerWebExchange exchange,
            HttpMethod method,
            String uri,
            Object body) {
        Long companyId = exchange.getAttribute("companyId");
        if (companyId == null) {
            throw new ResponseStatusException(FORBIDDEN, "API key is not associated with a company");
        }

        String clientId = exchange.getAttribute("apiClientId");
        String token = tokenService.issueToken(companyId, clientId);
        WebClient.RequestBodySpec request = webClient.method(method).uri(uri);
        WebClient.RequestHeadersSpec<?> authenticatedRequest = request.cookie("SESSION", token);
        if (body != null) {
            authenticatedRequest = request.bodyValue(body).cookie("SESSION", token);
        }

        return authenticatedRequest.exchangeToMono(response -> response.bodyToMono(Object.class)
                .map(responseBody -> ResponseEntity.status(response.statusCode()).body(responseBody))
                .defaultIfEmpty(ResponseEntity.status(response.statusCode()).<Object>build()));
    }

    public record ProjectRequest(
            @Schema(description = "Project name", example = "Apartment renovation", maxLength = 100, requiredMode = Schema.RequiredMode.REQUIRED)
            String name,
            @Schema(description = "Project description", example = "Kitchen and bathroom updates")
            String description,
            @Schema(description = "Project location", example = "Casablanca")
            String location,
            @Schema(description = "Project category", example = "Renovation", requiredMode = Schema.RequiredMode.REQUIRED)
            String category,
            @Schema(description = "Project status", allowableValues = {"PLANNING", "IN_PROGRESS", "COMPLETED"}, example = "PLANNING", requiredMode = Schema.RequiredMode.REQUIRED)
            String status,
            @Schema(description = "Project budget", example = "15000.00", minimum = "0", requiredMode = Schema.RequiredMode.REQUIRED)
            BigDecimal budget,
            @Schema(description = "Completion percentage from 0 to 100", example = "0", minimum = "0", maximum = "100", requiredMode = Schema.RequiredMode.REQUIRED)
            Integer progress) {}

        public record ProjectResponse(
            Long id,
            String name,
            String description,
            String location,
            String category,
            String status,
            BigDecimal budget,
            Integer progress,
            java.time.LocalDateTime createdAt,
            java.time.LocalDateTime updatedAt) {}
}