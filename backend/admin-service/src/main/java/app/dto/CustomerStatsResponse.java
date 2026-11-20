package app.dto;

public record CustomerStatsResponse(
    long totalCustomers,
    long activeCustomers,
    long newThisMonth,
    long suspendedCustomers,
    double monthlyGrowthPercentage
) {}