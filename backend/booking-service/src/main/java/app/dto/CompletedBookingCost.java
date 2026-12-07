package app.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CompletedBookingCost(Long projectId, BigDecimal amount, LocalDate date) {}
