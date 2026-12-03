package app.dto;

public class ProfessionDistributionResponse {
    private String name;
    private long count;
    private String color;

    public ProfessionDistributionResponse(String name, long count, String color) {
        this.name = name;
        this.count = count;
        this.color = color;
    }

    public String getName() { return name; }
    public long getCount() { return count; }
    public String getColor() { return color; }
}