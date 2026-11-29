package app.dto;

import java.time.LocalDateTime;

public record AdminBookingView(
    Long id,
    Long customerId,
    Long workerId,
    String service,
    LocalDateTime scheduledAt,
    Double price,
    String currency,
    String status
) {
}