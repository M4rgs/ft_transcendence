package app.dto;

public record CustomerProfileResponse(
    Long userId,
    CustomerPersonalInfoResponse personalInfo
) {
}
