package app.dto;

import java.util.List;

public record AdminCustomerPageResponse(
    List<AdminCustomerView> content,
    int page,
    int size,
    long totalElements,
    int totalPages
) {}
