package app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.CustomerBatchResponse;

@Service
public class CustomerServiceClient {

    private final RestClient client;

    public CustomerServiceClient(
        @Value("${CUSTOMER_SERVICE_URL:http://customer-service:8891}")
        String baseUrl
    ) {
        client = RestClient.create(baseUrl);
    }

    public CustomerBatchResponse getCustomers(List<Long> userIds) {
        return client.method(HttpMethod.POST)
            .uri("/api/customer/by-user-ids")
            .body(userIds)
            .retrieve()
            .body(CustomerBatchResponse.class);
    }
}
