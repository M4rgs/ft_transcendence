package app.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AdminCompanyPageResponse;
import app.dto.CompanyStatsResponse;

@Service
public class AdminCompanyService {

    private final CompanyServiceClient companyServiceClient;
    private final AuthServiceClient authServiceClient;

    public AdminCompanyService(
            CompanyServiceClient companyServiceClient,
            AuthServiceClient authServiceClient) {
        this.companyServiceClient = companyServiceClient;
        this.authServiceClient = authServiceClient;
    }

    public AdminCompanyPageResponse getCompanies(int page, int size) {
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

        return companyServiceClient.getCompanies(page, size);
    }

    public CompanyStatsResponse getStatistics() {
        return authServiceClient.getCompanyStats();
    }
}
