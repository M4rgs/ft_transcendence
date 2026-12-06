package app.service;

import java.util.List;
import java.util.Map;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.AdminWorkerView;
import app.dto.AdminWorkerPageResponse;
import app.dto.WorkerVerificationStatsResponse;
import app.model.WorkerVerificationPageResponse;

@Service 
public class WorkerServiceClient 
{
    private final RestClient client;

    public WorkerServiceClient(RestClient workerClient) {
        this.client = workerClient;
    }

    public WorkerVerificationPageResponse getPendingVerifications(int page, int size)
    {
        return client.get()
            .uri(uriBuilder -> uriBuilder
                .path("/api/worker/getWorkers")
                .queryParam("status", "PENDING")
                .queryParam("page", page)
                .queryParam("size", size)
                .build())
            .retrieve()
            .body(WorkerVerificationPageResponse.class);
    }

    public String approveVerification(Long id, String token)
    {
        return client.patch()
            .uri("/api/worker/verification/verify/{id}", id)
            .cookie("SESSION", token)
            .retrieve()
            .body(String.class);
    }

    public String rejectVerification(Long id, String token)
    {
        return client.patch()
            .uri("/api/worker/verification/reject/{id}", id)
            .cookie("SESSION", token)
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
    public AdminWorkerPageResponse getWorkers(String status, int page, int size)
    {
        return client.get()
            .uri(uriBuilder -> {
                uriBuilder.path("/api/worker/getWorkers");

                if (status != null && !status.isBlank()) {
                    uriBuilder.queryParam("status", status);
                }

                uriBuilder.queryParam("page", page);
                uriBuilder.queryParam("size", size);

                return uriBuilder.build();
            })
            .retrieve()
            .body(AdminWorkerPageResponse.class);
    }

    public List<AdminWorkerView> getWorkersByIds(List<Long> userIds)
    {
        return client.post()
            .uri("/api/worker/getWorkersByIds")
            .body(Map.of("userIds", userIds))
            .retrieve()
            .body(new ParameterizedTypeReference<List<AdminWorkerView>>() {});
    }
}
