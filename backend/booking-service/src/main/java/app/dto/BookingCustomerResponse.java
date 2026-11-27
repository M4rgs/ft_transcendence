package app.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record BookingCustomerResponse(
    Long id,
    Long workerId,
    WorkerInfo worker,
    String service,
    String status,
    LocalDate date,
    LocalTime time,
    Double price,
    String address,
    String description,
    String urgency,
    String addressType,
    String currency,
    List<String> photos
) {}