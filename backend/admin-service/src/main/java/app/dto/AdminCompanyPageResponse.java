package app.dto;

import java.util.List;

public record AdminCompanyPageResponse(
    List<AdminCompanyView> content,
    int page,
    int size,
    long totalElements,
    int totalPages
) {
}
