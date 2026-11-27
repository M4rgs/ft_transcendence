
package app.gateway.security;

import app.entity.ApiKey;
import app.repository.ApiKeyRepository;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilterChain;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.data.redis.core.script.RedisScript;

import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ApiKeyFilter implements WebFilter {

    private static final int LIMIT = 60;
    private static final int WINDOW_SECONDS = 60;
    private static final RedisScript<Long> RATE_LIMIT_SCRIPT = new DefaultRedisScript<>(
            "local count = redis.call('INCR', KEYS[1]); " +
            "if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]); end; " +
            "return count;",
            Long.class);

    private final ApiKeyRepository repository;
    private final ReactiveStringRedisTemplate redisTemplate;

    public ApiKeyFilter(ApiKeyRepository repository, ReactiveStringRedisTemplate redisTemplate) {
        this.repository = repository;
        this.redisTemplate = redisTemplate;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        if (!path.startsWith("/api/v1/")) {
            return chain.filter(exchange);
        }

        String apiKey = exchange.getRequest().getHeaders().getFirst("X-API-Key");

        if (apiKey == null || apiKey.isBlank()) {
            return reject(exchange, HttpStatus.UNAUTHORIZED);
        }

        String hash;

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            hash = HexFormat.of().formatHex(
                digest.digest(apiKey.getBytes(StandardCharsets.UTF_8))
            );
        } catch (NoSuchAlgorithmException e) {
            return Mono.error(e);
        }

        return Mono.fromCallable(() -> repository.findByKeyHashAndActiveTrue(hash))
            .subscribeOn(Schedulers.boundedElastic())
            .flatMap(clientResult -> {
                if (clientResult.isEmpty()) {
                    return reject(exchange, HttpStatus.UNAUTHORIZED);
                }

                ApiKey client = clientResult.get();
                String clientId = client.getId();
                long window = System.currentTimeMillis() / (WINDOW_SECONDS * 1000L);
                String rateKey = "public-api:rate:" + clientId + ":" + window;

                return redisTemplate.execute(
                                RATE_LIMIT_SCRIPT,
                                List.of(rateKey),
                                String.valueOf(WINDOW_SECONDS))
                        .next()
                        .onErrorResume(error -> Mono.just(-1L))
                        .defaultIfEmpty(-1L)
                        .flatMap(count -> {
                            if (count < 0) {
                                return reject(exchange, HttpStatus.SERVICE_UNAVAILABLE);
                            }

                            var headers = exchange.getResponse().getHeaders();
                            headers.set("X-RateLimit-Limit", String.valueOf(LIMIT));
                            headers.set("X-RateLimit-Remaining", String.valueOf(Math.max(0, LIMIT - count)));

                            if (count > LIMIT) {
                                headers.set("Retry-After", String.valueOf(
                                        WINDOW_SECONDS - (System.currentTimeMillis() / 1000L % WINDOW_SECONDS)));
                                return reject(exchange, HttpStatus.TOO_MANY_REQUESTS);
                            }

                            exchange.getAttributes().put("apiClientId", clientId);
                            if (client.getCompanyId() != null) {
                                exchange.getAttributes().put("companyId", client.getCompanyId());
                            }
                            return chain.filter(exchange);
                        });
            });
    }

    private Mono<Void> reject(ServerWebExchange exchange, HttpStatus status) {
        exchange.getResponse().setStatusCode(status);
        return exchange.getResponse().setComplete();
    }

}
