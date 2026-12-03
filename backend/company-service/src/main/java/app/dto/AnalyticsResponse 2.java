package app.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AnalyticsResponse {
    private long activeProjects;
    private long activeWorkers;
    private long completedJobs;
    private BigDecimal totalSpending;
    private double completionRate;
    private double avgWorkerRating;
    private List<MonthlySpendingResponse> monthlySpending;
    private List<Map<String, Object>> jobsByPeriod;
    private List<ProjectPerformanceResponse> projectPerformance;
    private List<ProfessionDistributionResponse> professionDistribution;
    private List<TopWorkerResponse> topWorkers;
    private List<PerformanceMetricResponse> performanceMetrics;

    public AnalyticsResponse(
            long activeProjects,
            long activeWorkers,
            long completedJobs,
            BigDecimal totalSpending,
            double completionRate,
            double avgWorkerRating,
            List<MonthlySpendingResponse> monthlySpending,
            List<Map<String, Object>> jobsByPeriod,
            List<ProjectPerformanceResponse> projectPerformance,
            List<ProfessionDistributionResponse> professionDistribution,
            List<TopWorkerResponse> topWorkers,
            List<PerformanceMetricResponse> performanceMetrics) {
        this.activeProjects = activeProjects;
        this.activeWorkers = activeWorkers;
        this.completedJobs = completedJobs;
        this.totalSpending = totalSpending;
        this.completionRate = completionRate;
        this.avgWorkerRating = avgWorkerRating;
        this.monthlySpending = monthlySpending;
        this.jobsByPeriod = jobsByPeriod;
        this.projectPerformance = projectPerformance;
        this.professionDistribution = professionDistribution;
        this.topWorkers = topWorkers;
        this.performanceMetrics = performanceMetrics;
    }

    public long getActiveProjects() { return activeProjects; }
    public long getActiveWorkers() { return activeWorkers; }
    public long getCompletedJobs() { return completedJobs; }
    public BigDecimal getTotalSpending() { return totalSpending; }
    public double getCompletionRate() { return completionRate; }
    public double getAvgWorkerRating() { return avgWorkerRating; }
    public List<MonthlySpendingResponse> getMonthlySpending() { return monthlySpending; }
    public List<Map<String, Object>> getJobsByPeriod() { return jobsByPeriod; }
    public List<ProjectPerformanceResponse> getProjectPerformance() { return projectPerformance; }
    public List<ProfessionDistributionResponse> getProfessionDistribution() { return professionDistribution; }
    public List<TopWorkerResponse> getTopWorkers() { return topWorkers; }
    public List<PerformanceMetricResponse> getPerformanceMetrics() { return performanceMetrics; }
}