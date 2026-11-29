package app.service;

import java.util.List;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.model.UserPageResponse;
import app.model.UserStatsResponse;
import app.dto.UserGrowthResponse;
import app.dto.UserView;
import app.dto.CustomerStatsResponse;
import app.dto.CompanyStatsResponse;

@Service
public class AuthServiceClient {

    private final RestClient client;

    public AuthServiceClient(RestClient authClient) {
        this.client = authClient;
    }

    public UserPageResponse getUsers(String role, String status, String search, int page, int size) 
    {
        return client.get().uri(uriBuilder -> {

            uriBuilder.path("/api/auth/users");

            if (role != null && !role.isBlank())
                uriBuilder.queryParam("role", role);

            if (status != null && !status.isBlank())
                uriBuilder.queryParam("status", status);

            if (search != null && !search.isBlank())
                uriBuilder.queryParam("search", search);

            uriBuilder.queryParam("page", page);
            uriBuilder.queryParam("size", size);

            return uriBuilder.build();
        })
        .retrieve()
        .body(UserPageResponse.class);
    }

        public UserStatsResponse getUserStats() 
        {
            return client.get()
                .uri("/api/auth/users/stats")
                .retrieve()
                .body(UserStatsResponse.class);
        }

    public UserView banUser(Long id)
    {
        return client.patch()
            .uri("/api/auth/users/{id}/ban", id)
            .retrieve()
            .body(UserView.class);
    }
    public UserView unbanUser(Long id)
    {
        return client.patch()
            .uri("/api/auth/users/{id}/unban", id)
            .retrieve()
            .body(UserView.class);
    }

    public List<UserGrowthResponse> getUserGrowth(int months)
    {
        return client.get()
            .uri(uriBuilder ->
                uriBuilder
                    .path("/api/auth/users/growth")
                    .queryParam("months", months)
                    .build()
            )
            .retrieve()
            .body(new ParameterizedTypeReference<List<UserGrowthResponse>>() {});
    }
    public CustomerStatsResponse getCustomerStats()
    {
        return client.get()
            .uri("/api/auth/users/customer-stats")
            .retrieve()
            .body(CustomerStatsResponse.class);
    }

    public CompanyStatsResponse getCompanyStats()
    {
        return client.get()
            .uri("/api/auth/users/company-stats")
            .retrieve()
            .body(CompanyStatsResponse.class);
    }
}
