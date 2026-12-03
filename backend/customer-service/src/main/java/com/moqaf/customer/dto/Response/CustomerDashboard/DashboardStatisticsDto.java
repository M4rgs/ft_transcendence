package com.moqaf.customer.dto.Response.CustomerDashboard;

import java.math.BigDecimal;

public record DashboardStatisticsDto(
    long totalBookings,
    long bookingsChange,
    long completedBookings,
    double completionRate,
    BigDecimal totalSpent,
    BigDecimal spendingDelta,
    BigDecimal spendingChange,
    long favoriteWorkers,
    Long availableFavoriteWorkers
) {}