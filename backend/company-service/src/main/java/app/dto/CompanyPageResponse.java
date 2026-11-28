package app.dto;

import java.util.List;

public record CompanyPageResponse(
        List<AdminCompanyResponse> content,
        long totalElements,
        int totalPages,
        int page,
        int size
) {}