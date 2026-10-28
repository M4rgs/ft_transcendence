package app.service;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.model.UserPageResponse;
import app.model.UserStatsResponse;
import app.dto.UserView;
import app.dto.VerificationDecisionRequest;

import java.util.List;

@Service
public class AuthServiceClient {

    private final RestClient client;

    public AuthServiceClient(RestClient authClient) {
        this.client = authClient;
    }

    // method 1: getPendingVerifications()
    public List<UserView> getPendingVerifications() 
    {
        return client.get()
            .uri("/api/auth/verifications/pending")
            .retrieve()
            .body(new ParameterizedTypeReference<List<UserView>>() {});
    }
    // method 2: approveVerification(Long id)

    public String approveVerification(Long id)
    {
        VerificationDecisionRequest req = new VerificationDecisionRequest();
        req.setStatus("approved");
        return client.patch()
            .uri("/api/auth/users/{id}/verification", id)
            .body(req)
            .retrieve()
            .body(String.class);
    }
    // method 3: rejectVerification(Long id, String reason)
    public String rejectVerification(Long id, String reason)
    {
        VerificationDecisionRequest req = new VerificationDecisionRequest();
        req.setStatus("rejected");
        req.setReason(reason);
        return client.patch()
            .uri("/api/auth/users/{id}/verification", id)
            .body(req)
            .retrieve()
            .body(String.class);
    }

    public UserPageResponse getUsers(String role, String status, String search, int page, int size) 
        {

        return client.get()
            .uri(uriBuilder -> {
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
}