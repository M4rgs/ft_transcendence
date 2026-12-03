package com.moqaf.customer.dto.Response;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

// WorkerInfo worker, add the worker object data for the detils

public record BookingServiceResponse(

        Long id,

        Long workerId,

        Object worker,

        Long customerId,

        LocalDateTime scheduledAt,

        LocalDate date,
        
        LocalTime time,

        @JsonAlias("location")
        String address,

        LocalDateTime createdAt,

        @JsonAlias("completed_at")
        LocalDateTime completedAt,

        @JsonProperty("accepted_at")
        LocalDateTime acceptedAt,

        @JsonAlias("cancelled_at")
        LocalDateTime cancelledAt,

        String service,

        String urgency,

        String selectedService,

        String description,

        String addressType,

        @JsonAlias("cancellation_reason")
        String cancellationReason,

        Double price,

        String currency,

        String status,

        Double reviewRating,

        String reviewText,

        LocalDateTime reviewedAt,

        String workerFeedback,

        List<String> photos

) {}