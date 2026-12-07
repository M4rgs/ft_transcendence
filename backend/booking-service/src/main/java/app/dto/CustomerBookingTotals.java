package app.dto;

import java.math.BigDecimal;

public record CustomerBookingTotals(
    Long customerId, Long totalBookings, Long completedBookings, Long cancelledBookings, BigDecimal totalSpending
) {}
