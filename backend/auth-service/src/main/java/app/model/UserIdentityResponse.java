package app.model;

public record UserIdentityResponse(
    Long id,
    String role,
    boolean banned
) {
    public static UserIdentityResponse from(User user) {
        return new UserIdentityResponse(
            user.getId(),
            user.getRole(),
            user.isBanned()
        );
    }
}
