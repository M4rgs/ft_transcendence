package app.dto;

public record WorkerInfo(
    Long id,
    String firstName,
    String lastName,
    String profession,
    String avatar,
    Double rating
) {}
