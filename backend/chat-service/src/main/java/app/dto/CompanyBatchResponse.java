package app.dto;

import java.util.List;

public record CompanyBatchResponse(
    List<CompanyProfileResponse> companies,
    List<Long> notFoundUserIds
) {
}
