package app.model;

public record UserStatsResponse(
    long totalUsers,
    long activeUsers,
    long bannedUsers,
    long newThisMonth,
    long activeWorkers,
    long activeCustomers,
    long activeCompanies
) {}