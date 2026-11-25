package app.dto;

public record WorkerProfileResponse(
    Long id,
    String firstName,
    String lastName,
    String avatar
) {
}
