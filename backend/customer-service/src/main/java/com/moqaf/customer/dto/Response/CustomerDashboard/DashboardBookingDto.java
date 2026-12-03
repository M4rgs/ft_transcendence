package com.moqaf.customer.dto.Response.CustomerDashboard;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DashboardBookingDto(
    Long id,
    DashboardWorkerDto worker,
    String service,
    String description,
    String status,
    LocalDateTime scheduledAt,
    String location,
    BigDecimal price,
    String currency,
    Double reviewRating,
    String reviewText,
    String cancellationReason
) {}