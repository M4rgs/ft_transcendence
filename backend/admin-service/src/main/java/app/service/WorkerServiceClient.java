package app.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.WorkerVerificationStatsResponse;
import app.model.WorkerVerificationPageResponse;

@Service 
public class WorkerServiceClient 
{
    private final RestClient client;

    public WorkerServiceClient(RestClient workerClient) {
        this.client = workerClient;
    }

    public WorkerVerificationPageResponse getPendingVerifications() 
    {
        return client.get()
            .uri("/api/worker/getWorkers?status=PENDING&size=10&page=0")
            .retrieve()
            .body(WorkerVerificationPageResponse.class);
    }

    public String approveVerification(Long id)
    {
        return client.patch()
            .uri("/api/worker/verification/verify/{id}", id)
            .retrieve()
            .body(String.class);
    }

    public String rejectVerification(Long id)
    {
        return client.patch()
            .uri("/api/worker/verification/decline/{id}", id)
            .retrieve()
            .body(String.class);
    }

    public WorkerVerificationStatsResponse getVerificationStats()
    {
        return client.get()
            .uri("/api/worker/verification/stats")
            .retrieve()
            .body(WorkerVerificationStatsResponse.class);
    }
}
