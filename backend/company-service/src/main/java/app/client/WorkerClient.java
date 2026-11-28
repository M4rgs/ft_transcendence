package app.client;

import app.dto.PlatformWorkerPageResponse;
import app.dto.PlatformWorkerResponse;
import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.ArrayList;
import java.util.List;

@Component
public class WorkerClient {
    private final RestClient restClient;

    public WorkerClient(
            @Value("${worker.service.url:http://worker-service:8889}")
            String workerServiceUrl) {
        this.restClient = RestClient.create(workerServiceUrl);
    }

    public boolean isVerifiedWorker(Long workerId) {
        try {
            Boolean result = restClient.get()
                    .uri("/api/worker/check/exists?workerId={workerId}", workerId)
                    .retrieve()
                    .body(Boolean.class);

            return Boolean.TRUE.equals(result);
        } catch (RestClientException exception) {
            return false;
        }
    }

    public PlatformWorkerPageResponse getVerifiedWorkers(int page, int size) {
        JsonNode response = restClient.post()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/worker/getTopWorkers")
                        .queryParam("page", page)
                        .queryParam("size", size)
                        .build())
                .retrieve()
                .body(JsonNode.class);

        if (response == null || !response.has("content")
                || !response.get("content").isArray()) {
            throw new IllegalStateException(
                    "Invalid response received from Worker Service");
        }

        List<PlatformWorkerResponse> workers = new ArrayList<>();

        for (JsonNode worker : response.get("content")) {
            workers.add(new PlatformWorkerResponse(
                    worker.path("id").asLong(),
                    worker.path("firstName").asText(""),
                    worker.path("lastName").asText(""),
                    worker.path("profession").asText(""),
                    worker.path("rating").asDouble(),
                    worker.path("completedJobs").asInt(),
                    worker.path("avaiable").asBoolean(false),
                    worker.path("avatar").isNull()
                            ? null
                            : worker.path("avatar").asText()
            ));
        }

        return new PlatformWorkerPageResponse(
                workers,
                response.path("totalElements").asLong(),
                response.path("totalPages").asInt(),
                response.path("number").asInt(),
                response.path("size").asInt()
        );
    }
}