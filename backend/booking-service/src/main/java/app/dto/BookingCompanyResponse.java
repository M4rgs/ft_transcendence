package app.dto;

import java.time.LocalDateTime;
import java.util.List;

public record BookingCompanyResponse(
    Long id,
    Long workerId,
    WorkerInfo worker,
    String service,
    Long projectId,
    String status,
    LocalDateTime scheduledAt,
    Double price,
    String location,
    String description,
    String urgency,
    String addressType,
    String currency,
    List<String> photos,
    LocalDateTime completedAt,
    LocalDateTime cancelledAt,
    String cancellationReason
) {}
