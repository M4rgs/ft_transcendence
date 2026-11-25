package app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.AuthUsersRequest;
import app.dto.WorkerProfileResponse;

@Service
public class WorkerServiceClient {

    private final RestClient client;

    public WorkerServiceClient(
        @Value("${WORKER_SERVICE_URL:http://worker-service:8889}")
        String baseUrl
    ) {
        client = RestClient.create(baseUrl);
    }

    public List<WorkerProfileResponse> getWorkers(List<Long> userIds) {
        return client.post()
            .uri("/api/worker/getWorkersByIds")
            .body(new AuthUsersRequest(userIds))
            .retrieve()
            .body(
                new ParameterizedTypeReference<
                    List<WorkerProfileResponse>
                >() {}
            );
    }
}
