package app.dto;

import java.time.LocalDateTime;
import java.util.List;

public record BookingRequest(
        Long workerId,
        LocalDateTime scheduledAt,
        String service,
        String selectedService,
        String urgency,
        String description,
        String addressType,
        Double price,
        String location,
        List<Long> photoIds
) {}