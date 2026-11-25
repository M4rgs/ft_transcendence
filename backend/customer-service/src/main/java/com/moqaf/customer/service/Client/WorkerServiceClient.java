
package com.moqaf.customer.service.Client;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WorkerServiceClient {

    private final RestClient workerClient;

    public WorkerServiceClient( @Qualifier("workerRestClient") RestClient workerClient) {
        this.workerClient = workerClient;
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
