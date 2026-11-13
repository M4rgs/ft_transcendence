package app.service;

import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AdminWorkerPageResponse;

@Service
public class AdminWorkerService {

    private static final Set<String> ALLOWED_STATUSES =
        Set.of("PENDING", "VERIFIED", "REJECTED");

    private final WorkerServiceClient workerClient;

    public AdminWorkerService(WorkerServiceClient workerClient)
    {
        this.workerClient = workerClient;
    }

    public AdminWorkerPageResponse getWorkers(
            String status,
            int page,
            int size)
    {
        if (page < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "page must not be negative"
            );
        }

        if (size <= 0 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "size must be between 1 and 100"
            );
        }

        String normalizedStatus = null;

        if (status != null && !status.isBlank()) {
            normalizedStatus = status.trim().toUpperCase();

            if (!ALLOWED_STATUSES.contains(normalizedStatus)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "status must be PENDING, VERIFIED, or REJECTED"
                );
            }
        }

        return workerClient.getWorkers(
            normalizedStatus,
            page,
            size
        );
    }
}