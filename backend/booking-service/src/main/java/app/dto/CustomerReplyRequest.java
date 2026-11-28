package app.dto;

public record CustomerReplyRequest(
    Long bookingId,
    Double rating,
    String reply
) {}