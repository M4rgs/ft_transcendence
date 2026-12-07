package app.dto;

import java.time.LocalDateTime;

public record AdminBookingView(
    Long id,
    Long customerId,
    String customerName,
    Long companyId,
    String companyName,
    Long workerId,
    String workerName,
    String service,
    LocalDateTime scheduledAt,
    Double price,
    String currency,
    String status
) {
}