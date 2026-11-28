package app.dto;

import java.util.List;

public record CompanyBatchResponse(
        List<AdminCompanyResponse> companies,
        List<Long> notFoundUserIds
) {}