package app.dto;

import java.util.List;

public record CustomerBatchResponse(
    List<CustomerProfileResponse> customers,
    List<Long> notFoundUserIds
) {
}
