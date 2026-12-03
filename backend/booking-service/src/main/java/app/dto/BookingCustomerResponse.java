package app.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public record BookingCustomerResponse(
    Long id,
    Long workerId,
    WorkerInfo worker,
    String service,
    String status,
    LocalDateTime scheduledAt,
    Double price,
    String location,
    String description,
    String urgency,
    String addressType,
    String currency,
    List<String> photos,

    LocalDateTime createdAt,
    LocalDateTime acceptedAt,
    LocalDateTime completedAt,
    LocalDateTime cancelledAt,
    String cancellationReason,
    Double reviewRating,
    String reviewText,
    LocalDateTime reviewedAt,
    String workerFeedback
) {}