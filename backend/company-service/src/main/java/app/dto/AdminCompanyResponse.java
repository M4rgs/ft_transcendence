package app.dto;

import app.entity.Company;
import java.time.LocalDateTime;

public record AdminCompanyResponse(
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
    public AdminCompanyResponse(Company company) {
        this(
                company.getId(),
                company.getId(),
                company.getName(),
                company.getType(),
                company.getPhone(),
                company.getLocation(),
                company.getSize(),
                company.getCreatedAt(),
                company.getUpdatedAt()
        );
    }
}