package com.moqaf.customer.dto.Response;

import java.math.BigDecimal;

public record CustomerBookingTotals(
    Long customerId, Long totalBookings, Long completedBookings, Long cancelledBookings, BigDecimal totalSpending
) {}
