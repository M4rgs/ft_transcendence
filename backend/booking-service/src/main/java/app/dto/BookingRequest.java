package app.dto;

import java.time.LocalDateTime;

public record BookingRequest(
        Long workerId,
        LocalDateTime scheduledAt,
        String service,
        String urgency,
        String description,
        String addressType,
        Double price,
        String location
) {}