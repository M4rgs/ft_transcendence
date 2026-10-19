package app.service;

import app.dto.VerificationDecisionRequest;
import app.dto.VerificationView;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;


import java.util.List;

@Service
public class AuthServiceClient {

    private final RestClient client;

    public AuthServiceClient(RestClient authClient) {
        this.client = authClient;
    }

    // method 1: getPendingVerifications()
    public List<VerificationView> getPendingVerifications() 
    {
        return client.get()
            .uri("/api/auth/verifications/pending")
            .retrieve()
            .body(new ParameterizedTypeReference<List<VerificationView>>() {});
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

}