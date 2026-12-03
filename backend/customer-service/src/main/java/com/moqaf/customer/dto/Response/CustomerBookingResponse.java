package com.moqaf.customer.dto.Response;


import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;



public record CustomerBookingResponse(

        Long id,

        Long workerId,

        Object worker,

        String service,

        String status,

        LocalDate date,

        LocalTime time,

        Double price,

        String currency,

        String address,

        String urgency,

        String description,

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