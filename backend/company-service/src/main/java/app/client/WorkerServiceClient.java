package app.client;

import app.dto.TopWorkerResponse;

import tools.jackson.databind.JsonNode;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Component
public class WorkerServiceClient {

    private final RestClient restClient;

    public WorkerServiceClient(
            @Value("${worker.service.url:http://worker-service:8889}")
            String workerServiceUrl) {

        this.restClient = RestClient.create(workerServiceUrl);
    }

    public List<TopWorkerResponse> getVerifiedWorkers() {

        List<TopWorkerResponse> workers = new ArrayList<>();

        int page = 0;
        int totalPages;

        do {
            int currentPage = page;

            JsonNode response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/worker/getWorkers")
                            .queryParam("status", "VERIFIED")
                            .queryParam("page", currentPage)
                            .queryParam("size", 100)
                            .build())
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null || !response.has("content")) {
                throw new IllegalStateException(
                        "Invalid response received from Worker Service"
                );
            }

            JsonNode content = response.get("content");

            for (JsonNode worker : content) {

                workers.add(new TopWorkerResponse(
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

            totalPages = response.path("totalPages").asInt(0);
            page++;

        } while (page < totalPages);

        return workers;
    }
}