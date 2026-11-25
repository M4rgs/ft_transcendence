package app.dto;

public record ParticipantProfileResponse(
    Long userId,
    String role,
    String displayName,
    String imageUrl
) {
}
