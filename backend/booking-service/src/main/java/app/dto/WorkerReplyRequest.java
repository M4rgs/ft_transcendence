package app.dto;

public record WorkerReplyRequest(
    Long bookingId,
    String reply
) {}