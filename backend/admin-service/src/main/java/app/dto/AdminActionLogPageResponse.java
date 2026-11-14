package app.dto;

import java.util.List;

public record AdminActionLogPageResponse (
    List<AdminActionLogResponse> content,
    long totalElements,
    int totalPages,
    int number,
    int size
) {}