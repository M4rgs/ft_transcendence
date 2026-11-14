package app.dto;


public record VerificationStats(long totalWorkers, long verifiedWorkers, long pendingWorkers, long rejectedWorkers) {
}