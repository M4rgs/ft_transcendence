package com.moqaf.customer.dto.Response.CustomerDashboard;

import java.math.BigDecimal;

public record DashboardStatisticsDto(
    long totalBookings,
    long bookingsChange,
    long completedBookings,
    double completionRate,
    BigDecimal totalSpent,
    double spendingChange,
    long favoriteWorkers,
    long availableFavoriteWorkers
) {}