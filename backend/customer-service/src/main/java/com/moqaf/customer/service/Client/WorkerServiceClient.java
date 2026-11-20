package com.moqaf.customer.service.Client;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service 
public class WorkerServiceClient {
    
    private final RestClient workerClient;

    public WorkerServiceClient(RestClient workerClient) {
        this.workerClient = workerClient;
    }

    public Object getWorkers(String status, int page, int size) {
       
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
    }

    public Object getWorkerById(Long workerId) {
        return workerClient.get()
                .uri("/api/worker/profile/fullinfos/{id}", workerId)
                .retrieve()
                .body(Object.class);
    }
}
