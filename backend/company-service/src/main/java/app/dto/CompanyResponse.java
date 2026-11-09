package app.dto;

import app.entity.Company;
import java.time.LocalDateTime;

public record CompanyResponse(
    Long id,
    String name,
    String type,
    String phone,
    String location,
    String size,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public CompanyResponse(Company company) {
        this(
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