package app.dto;


import java.util.List;

public record CompanyAdminBatchResponse(
    List<AdminCompanyView> companies,
    List<Long> notFoundUserIds
){}
