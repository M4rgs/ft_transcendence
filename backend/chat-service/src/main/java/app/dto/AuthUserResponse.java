package app.dto;

public record AuthUserResponse(
    Long id,
    String role,
    boolean banned
) {
}
