package com.moqaf.customer.dto.Response;

import java.util.List;

public record CustomerPageResponse(
    List<CustomerAdminResponse> content,
    int page,
    int size,
    long totalElements,
    int totalPages
) {}