package app.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;

public record BookingWorkerResponse(
    Long id,
    Long workerId,
    CustomerInfo customer,
    Long projectId,
    Long companyId,
    String companyName,
    LocalDateTime scheduledAt,
    LocalDate date,
    LocalTime time,
    LocalDateTime createdAt,
    LocalDateTime completed_at,
    LocalDateTime accepted_at,
    LocalDateTime cancelled_at,
    String service,
    String urgency,
    String selectedService,
    String description,
    String addressType,
    String location,
    String cancellation_reason,
    Double price,
    String currency,
    String status,
    Double reviewRating,
    String reviewText,
    String reviewTextCustomer,
    List<String> photos
) {}
