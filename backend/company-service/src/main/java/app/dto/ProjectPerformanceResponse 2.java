package app.dto;

import java.math.BigDecimal;

public class ProjectPerformanceResponse {
    private String name;
    private BigDecimal budget;
    private double completion;
    private double target;

    public ProjectPerformanceResponse(String name, BigDecimal budget, double completion, double target) {
        this.name = name;
        this.budget = budget;
        this.completion = completion;
        this.target = target;
    }

    public String getName() { return name; }
    public BigDecimal getBudget() { return budget; }
    public double getCompletion() { return completion; }
    public double getTarget() { return target; }
}