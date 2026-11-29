package app.dto;

public record CompanyStatsResponse(
    long totalCompanies,
    long activeCompanies,
    long newThisMonth,
    long suspendedCompanies,
    double monthlyGrowthPercentage
) {}
