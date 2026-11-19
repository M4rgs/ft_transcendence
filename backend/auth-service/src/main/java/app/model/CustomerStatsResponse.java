package app.model;

public record CustomerStatsResponse(
    long totalCustomers,
    long activeCustomers,
    long newThisMonth,
    long suspendedCustomers,
    double monthlyGrowthPercentage
) {}