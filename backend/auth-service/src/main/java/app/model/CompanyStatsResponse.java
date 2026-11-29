package app.model;

public record CompanyStatsResponse(
    long totalCompanies,
    long activeCompanies,
    long newThisMonth,
    long suspendedCompanies,
    double monthlyGrowthPercentage
) {
}
