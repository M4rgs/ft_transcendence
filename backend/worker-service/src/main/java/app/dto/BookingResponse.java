package app.dto;

import java.time.LocalDateTime;
import java.util.List;

public record BookingResponse(
    String addressType,
    LocalDateTime createdAt,
    String currency,
    Long customerId,
    Long projectId,
    Long companyId,
    String companyName,
    String description,
    Long id,
    String location,
    List<String> photos,
    Double price,
    LocalDateTime scheduledAt,
    LocalDateTime cancelled_at,
    LocalDateTime accepted_at,
    String selectedService,
    String service,
    String status,
    String urgency,
    Long workerId,
    CustomerInfo customer,
    String cancellation_reason,
    Double reviewRating,
    String reviewText,
    String reviewTextCustomer

) {}
