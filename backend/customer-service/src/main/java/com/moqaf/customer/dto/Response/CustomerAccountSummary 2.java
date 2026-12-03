package com.moqaf.customer.dto.Response;

import java.math.BigDecimal;

public record CustomerAccountSummary(
    long totalBookings,
    long completedBookings,
    long cancelledBookings,
    BigDecimal totalSpending,
    long favorites,
    long reviews,
    String currency
) {}
