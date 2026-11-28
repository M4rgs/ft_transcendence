package app.service;

import java.util.List;

import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.AdminCustomerPageResponse;
import app.dto.CustomerAdminBatchResponse;

@Service 
public class CustomerServiceClient 
{
    private final RestClient client;

    public CustomerServiceClient(RestClient customerClient) {
        this.client = customerClient;
    }    
    public AdminCustomerPageResponse getCustomers(int page, int size)
    {
        return client.get()
            .uri(uriBuilder -> {
                uriBuilder.path("/api/customer/getCustomers");
                uriBuilder.queryParam("page", page);
                uriBuilder.queryParam("size", size);

                return uriBuilder.build();
            })
            .retrieve()
            .body(AdminCustomerPageResponse.class);
    }

    public CustomerAdminBatchResponse getCustomersByUserIds(List<Long> userIds)
    {
        return client.method(HttpMethod.GET)
            .uri("/api/customer/by-user-ids")
            .body(userIds)
            .retrieve()
            .body(CustomerAdminBatchResponse.class);
    }

}
