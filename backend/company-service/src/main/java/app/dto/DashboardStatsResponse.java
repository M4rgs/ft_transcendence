package app.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsResponse {

    private long totalProjects;
    private BigDecimal totalSpending;
    private long workersHired;
    private List<MonthlySpendingResponse> monthlySpending;

    public DashboardStatsResponse(
            long totalProjects,
            BigDecimal totalSpending,
            List<MonthlySpendingResponse> monthlySpending,
            long workersHired) {

        this.totalProjects = totalProjects;
        this.totalSpending = totalSpending;
        this.workersHired = workersHired;
        this.monthlySpending = monthlySpending;
    }

    public long getTotalProjects() {
        return totalProjects;
    }

    public long getWorkersHired() { return workersHired; }

    public BigDecimal getTotalSpending() {
        return totalSpending;
    }

    public List<MonthlySpendingResponse> getMonthlySpending() {
        return monthlySpending;
    }
}