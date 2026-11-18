package com.moqaf.customer.dto.Response;

import java.util.List;


public record CustomerAdminBatchResponse(
    List<CustomerAdminResponse> customers,
    List<Long> notFoundUserIds
) {
    
}
