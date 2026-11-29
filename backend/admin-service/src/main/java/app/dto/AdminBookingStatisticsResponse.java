package app.dto;

public record AdminBookingStatisticsResponse(
    Long new_request,
    Long in_progress,
    Long cancelled,
    Long completed
) {
}
