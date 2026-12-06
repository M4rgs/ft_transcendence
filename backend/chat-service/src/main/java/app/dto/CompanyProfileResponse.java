package app.dto;

import java.time.LocalDateTime;

public record CompanyProfileResponse(
    Long id,
    Long userId,
    String name,
    String type,
    String phone,
    String location,
    String size,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
}
