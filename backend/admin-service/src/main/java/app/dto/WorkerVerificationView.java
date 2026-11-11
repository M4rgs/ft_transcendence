package app.dto;


public record WorkerVerificationView(
    Long id,
    String firstName,
    String lastName,
    String phone,
    String profession,
    String location,
    String verified,
    String avatar,
    int experience,
    String primarySkills
) {}