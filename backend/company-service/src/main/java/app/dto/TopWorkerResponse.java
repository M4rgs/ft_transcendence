package app.dto;

import java.math.BigDecimal;

public class TopWorkerResponse {
    private Long id;
    private String name;
    private String profession;
    private int jobs;
    private double completion;
    private double rating;
    private int reliability;
    private BigDecimal paid;
    private String project;

    public TopWorkerResponse(Long id, String name, String profession, int jobs, double completion, double rating, int reliability, BigDecimal paid, String project) {
        this.id = id;
        this.name = name;
        this.profession = profession;
        this.jobs = jobs;
        this.completion = completion;
        this.rating = rating;
        this.reliability = reliability;
        this.paid = paid;
        this.project = project;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getProfession() { return profession; }
    public int getJobs() { return jobs; }
    public double getCompletion() { return completion; }
    public double getRating() { return rating; }
    public int getReliability() { return reliability; }
    public BigDecimal getPaid() { return paid; }
    public String getProject() { return project; }
}