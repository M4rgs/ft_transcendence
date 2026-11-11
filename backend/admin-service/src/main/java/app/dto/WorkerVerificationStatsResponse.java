package app.dto;

public record WorkerVerificationStatsResponse(
    long totalWorkers,
    long pendingWorkers,
    long rejectedWorkers,
    long approvedWorkers
) {}