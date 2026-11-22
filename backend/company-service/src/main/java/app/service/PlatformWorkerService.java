package app.service;

import app.client.WorkerServiceClient;
import app.dto.TopWorkerResponse;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlatformWorkerService {

    private final WorkerServiceClient workerServiceClient;

    public PlatformWorkerService(
            WorkerServiceClient workerServiceClient) {
        this.workerServiceClient = workerServiceClient;
    }

    public List<TopWorkerResponse> getPlatformWorkers() {
        return workerServiceClient.getVerifiedWorkers();
    }
}