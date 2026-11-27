package app.config;

import app.entity.ApiKey;
import app.repository.ApiKeyRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;

@Configuration
public class ApiKeyInitializer {

    @Bean
    ApplicationRunner initializeApiKey(
            ApiKeyRepository repository,
            @Value("${PUBLIC_API_KEY:}") String configuredKey) {
        return args -> {
            if (configuredKey.isBlank() || repository.existsById("default-client")) {
                return;
            }

            String hash = HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256")
                            .digest(configuredKey.getBytes(StandardCharsets.UTF_8)));

            ApiKey apiKey = new ApiKey();
            apiKey.setId("default-client");
            apiKey.setName("Default Client");
            apiKey.setKeyHash(hash);
            apiKey.setActive(true);

            repository.save(apiKey);
        };
    }
}