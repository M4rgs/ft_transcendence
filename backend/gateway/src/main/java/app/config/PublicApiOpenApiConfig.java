package app.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PublicApiOpenApiConfig {

    @Bean
    OpenAPI publicApiOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("MOQAF Public API")
                        .version("v1")
                        .description("Public API for company projects.\n\n"
                                + "Authentication: send X-API-Key on every /api/v1 request. Obtain a key through "
                                + "POST /internal/api-keys using X-Management-Secret; the raw key is returned once. "
                                + "Set companyId when creating a key to scope project access to that company.\n\n"
                                + "Rate limit: 60 requests per API key in each UTC-aligned 60-second fixed window. "
                                + "The limit resets at the next window; it is not a rolling-window refill. "
                                + "Responses include X-RateLimit-Limit and X-RateLimit-Remaining. A 429 response "
                                + "includes Retry-After seconds.\n\n"
                                + "Ownership: project operations only act on the company associated with the API key. "
                                + "A project belonging to another company is returned as 404."))
                .components(new Components()
                        .addSecuritySchemes("ApiKeyAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name("X-API-Key")
                                .description("Required for /api/v1 endpoints. Obtain a key using POST /internal/api-keys; "
                                        + "that endpoint requires the separate X-Management-Secret scheme. Keys are "
                                        + "shown only once and company-project routes require a company-scoped key."))
                        .addSecuritySchemes("ManagementSecretAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name("X-Management-Secret")
                                .description("Server-side management credential from API_KEY_MANAGEMENT_SECRET. "
                                        + "Do not expose it in browser code or share it with API clients.")));
    }
}