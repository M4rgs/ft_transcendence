package app.dto;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.constraints.NotBlank;

public record BookingRequest(
    Long workerId,
    LocalDateTime scheduledAt,
    String service,
    Long projectId,
    String selectedService,
    String urgency,
    String description,
    String addressType,
    Double price,
    String location,
    List<Long> photoIds
) {}