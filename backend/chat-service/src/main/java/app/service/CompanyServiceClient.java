package app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.CompanyBatchRequest;
import app.dto.CompanyBatchResponse;

@Service
public class CompanyServiceClient {

    private final RestClient client;

    public CompanyServiceClient(
        @Value("${COMPANY_SERVICE_URL:http://company-service:8892}")
        String baseUrl
    ) {
        client = RestClient.create(baseUrl);
    }

    public CompanyBatchResponse getCompanies(List<Long> userIds) {
        return client.post()
            .uri("/api/company/admin/companies/by-user-ids")
            .body(new CompanyBatchRequest(userIds))
            .retrieve()
            .body(CompanyBatchResponse.class);
    }
}
