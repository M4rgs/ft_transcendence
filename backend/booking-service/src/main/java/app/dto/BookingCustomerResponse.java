package app.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record BookingCustomerResponse(
    Long id,
    Long workerId,
    WorkerInfo worker,
    String service,
    String status,
    LocalDate date,
    LocalTime time,
    Double price,
    String address
) {}