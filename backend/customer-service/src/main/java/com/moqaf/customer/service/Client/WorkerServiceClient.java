
package com.moqaf.customer.service.Client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class WorkerServiceClient {

    private final RestClient workerClient;

    public WorkerServiceClient( @Qualifier("workerRestClient") RestClient workerClient) {
        this.workerClient = workerClient;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record WorkerAvailability(Boolean avaiable) {}

    public Long countAvailableWorkers(List<Long> workerIds) {
        if (workerIds.isEmpty()) return 0L;

        try {
            var workers = workerClient.post()
                    .uri("/api/worker/getWorkersByIds")
                    .body(Map.of("userIds", workerIds))
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<WorkerAvailability>>() {});
            return workers == null ? null : workers.stream()
                    .filter(worker -> Boolean.TRUE.equals(worker.avaiable()))
                    .count();
        } catch (RestClientException error) {
            return null;
        }
    }

    public Object getWorkers(String status, int page, int size) {
        try {
            return workerClient.get()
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
                .body(Object.class);

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable",
                e
            );
        }
    }

    public Object getWorkerById(Long workerId) {
        try {
            return workerClient.get()
                .uri("/api/worker/profile/fullinfos/{id}", workerId)
                .retrieve()
                .body(Object.class);

        } catch (HttpClientErrorException.NotFound e) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Worker not found"
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable",
                e
            );
        }
    }
}
