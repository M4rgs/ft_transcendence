package app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.core.ParameterizedTypeReference;

import app.dto.AuthUserResponse;
import app.dto.AuthUsersRequest;

@Service
public class AuthServiceClient {

    private final RestClient client;

    public AuthServiceClient(@Value("${AUTH_SERVICE_URL:http://auth-service:8888}") String baseUrl
    ) 
    {
        client = RestClient.create(baseUrl);
    }

    public AuthUserResponse getUser(Long userId) {
        return client.get()
            .uri("/api/auth/users/{id}/identity", userId)
            .retrieve()
            .body(AuthUserResponse.class);
    }

    public List<AuthUserResponse> getUsers(List<Long> userIds) {
        return client.post()
            .uri("/api/auth/users/identities")
            .body(new AuthUsersRequest(userIds))
            .retrieve()
            .body(
                new ParameterizedTypeReference<List<AuthUserResponse>>() {}
            );
    }
}
