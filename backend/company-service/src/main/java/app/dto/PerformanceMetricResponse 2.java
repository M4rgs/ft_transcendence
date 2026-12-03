package app.dto;

public class PerformanceMetricResponse {
    private String metric;
    private double value;

    public PerformanceMetricResponse(String metric, double value) {
        this.metric = metric;
        this.value = value;
    }

    public String getMetric() { return metric; }
    public double getValue() { return value; }
}