package app.dto;

import java.time.LocalDateTime;

public record AdminCompanyView(
    Long id,
    Long userId,
    String name,
    String email,
    String type,
    String phone,
    String location,
    String size,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
)
{}
