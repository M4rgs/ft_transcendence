package app.dto;

public record TopWorkerResponse(
    Long id,
    String firstName,
    String lastName,
    String profession,
    double rating,
    int completedJobs,
    boolean available,
    String avatar
) {}