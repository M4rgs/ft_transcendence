package app.dto;

import java.util.List;

public record CustomerAdminBatchResponse(
    List<AdminCustomerView> customers,
    List<Long> notFoundUserIds
) {}
