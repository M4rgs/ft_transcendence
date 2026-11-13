package app.dto;

public record WorkerVerificationStatsResponse(
    long totalWorkers,
    long verifiedWorkers,
    long pendingWorkers,
    long rejectedWorkers
) {}
