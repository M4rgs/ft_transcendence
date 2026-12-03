package com.moqaf.customer.dto.Response;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

// WorkerInfo worker, add the worker object data for the detils

public record BookingServiceResponse(

        Long id,

        Long workerId,

        Long customerId,

        LocalDate date,
        
        LocalTime time,

        String address,

        LocalDateTime createdAt,

        @JsonProperty("completed_at")
        LocalDateTime completedAt,

        @JsonProperty("accepted_at")
        LocalDateTime acceptedAt,

        @JsonProperty("cancelled_at")
        LocalDateTime cancelledAt,

        String service,

        String urgency,

        String selectedService,

        String description,

        String addressType,

        @JsonProperty("cancellation_reason")
        String cancellationReason,

        Double price,

        String currency,

        String status,

        Double reviewRating,

        String reviewText,

        List<String> photos

) {}