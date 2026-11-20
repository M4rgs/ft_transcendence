package app.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import app.dto.CustomerStatsResponse;
import app.dto.AdminCustomerPageResponse;

@Service 
public class AdminCustomerService 
{

    private final CustomerServiceClient customerServiceClient;
    private final AuthServiceClient authServiceClient;

    public AdminCustomerService(
            CustomerServiceClient customerServiceClient,
            AuthServiceClient authServiceClient)
    {
        this.customerServiceClient = customerServiceClient;
        this.authServiceClient = authServiceClient;
    }

    public AdminCustomerPageResponse getCustomers(int page, int size)
    {
        if (page < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "page must not be negative"
            );
        }

        if (size <= 0 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "size must be between 1 and 100"
            );
        }
        return customerServiceClient.getCustomers(page, size);
    }    
    public CustomerStatsResponse getCustomerStats()
    {
        return authServiceClient.getCustomerStats();
    }
}

