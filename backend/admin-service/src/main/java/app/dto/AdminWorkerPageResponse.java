package app.dto;

import java.util.List;

public record AdminWorkerPageResponse(
    List<AdminWorkerView> content,
    long totalElements,
    int totalPages,
    int number,
    int size
) {}