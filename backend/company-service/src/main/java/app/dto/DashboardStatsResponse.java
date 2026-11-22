package app.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsResponse {

    private long totalProjects;
    private BigDecimal totalSpending;
    private List<MonthlySpendingResponse> monthlySpending;

    public DashboardStatsResponse(
            long totalProjects,
            BigDecimal totalSpending,
            List<MonthlySpendingResponse> monthlySpending) {

        this.totalProjects = totalProjects;
        this.totalSpending = totalSpending;
        this.monthlySpending = monthlySpending;
    }

    public long getTotalProjects() {
        return totalProjects;
    }

    public BigDecimal getTotalSpending() {
        return totalSpending;
    }

    public List<MonthlySpendingResponse> getMonthlySpending() {
        return monthlySpending;
    }
}