package app.dto;

import java.math.BigDecimal;
import java.util.List;

public record AnalyticsResponse(
        long activeProjects,
        long activeWorkers,
        long completedJobs,
        BigDecimal totalSpending,
        Double completionRate,
        Double avgWorkerRating,
        List<SpendingPeriod> spendingByPeriod,
        List<BookingPeriod> jobsByPeriod,
        List<ProjectPerformanceResponse> projectPerformance,
        List<ProfessionDistributionResponse> professionDistribution,
        List<TopWorkerResponse> topWorkers,
        List<PerformanceMetricResponse> performanceMetrics
) {
    public record SpendingPeriod(String label, BigDecimal amount) {}

    public record BookingPeriod(String label, long completed, long pending, long inProgress, long cancelled, long other) {}
}
