package app.dto;

import java.time.LocalDateTime;
import java.util.List;

public record BookingResponse(
    String addressType,
    LocalDateTime createdAt,
    String currency,
    Long customerId,
    String description,
    Long id,
    String location,
    List<String> photos,
    Double price,
    LocalDateTime scheduledAt,
    String selectedService,
    String service,
    String status,
    LocalDateTime updatedAt,
    String urgency,
    Long workerId
) {}