package app.dto;

import java.util.List;

public record AdminBookingPageResponse(
    List<AdminBookingView> content,
    int number,
    int size,
    long totalElements,
    int totalPages
) {
}