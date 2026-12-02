package app.service;


import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.AdminCompanyPageResponse;
import app.dto.CompanyAdminBatchResponse;

@Service
public class CompanyServiceClient {
    private final RestClient client;

    public CompanyServiceClient(RestClient companyClient) {
        this.client = companyClient;
    }
    public AdminCompanyPageResponse getCompanies(int page, int size)
    {
        return client.get()
            .uri(uriBuilder -> {
                uriBuilder.path("/api/company/admin/companies");
                uriBuilder.queryParam("page", page);
                uriBuilder.queryParam("size", size);

                return uriBuilder.build();
            })
            .retrieve()
            .body(AdminCompanyPageResponse.class);
    }
    public CompanyAdminBatchResponse getCompanyrsByUserIds(List<Long> userIds)
    {
        return client.post()
            .uri("/api/company/admin/companies/by-user-ids")
            .body(Map.of("userIds", userIds))
            .retrieve()
            .body(CompanyAdminBatchResponse.class);
    }
}
