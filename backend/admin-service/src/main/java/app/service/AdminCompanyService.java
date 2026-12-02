package app.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import app.dto.AdminCompanyPageResponse;
import app.dto.AdminCompanyView;
import app.dto.CompanyStatsResponse;
import app.model.UserPageResponse;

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

        AdminCompanyPageResponse companyPage = companyServiceClient.getCompanies(page, size);
        Set<Long> requestedUserIds = companyPage.content().stream()
            .map(AdminCompanyView::userId)
            .collect(Collectors.toSet());
        Map<Long, String> emailsByUserId = new HashMap<>();
        int authPage = 0;
        int authPageCount = 1;
        while (emailsByUserId.size() < requestedUserIds.size() && authPage < authPageCount) {
            UserPageResponse userPage = authServiceClient.getUsers("company", null, null, authPage, 100);
            userPage.data().stream()
                .filter(user -> requestedUserIds.contains(user.getId()))
                .forEach(user -> emailsByUserId.put(user.getId(), user.getEmail()));
            authPageCount = Math.max(1, (int) Math.ceil((double) userPage.total() / userPage.size()));
            authPage++;
        }

        return new AdminCompanyPageResponse(
            companyPage.content().stream()
                .map(company -> new AdminCompanyView(
                    company.id(),
                    company.userId(),
                    company.name(),
                    emailsByUserId.get(company.userId()),
                    company.type(),
                    company.phone(),
                    company.location(),
                    company.size(),
                    company.createdAt(),
                    company.updatedAt()
                ))
                .toList(),
            companyPage.page(),
            companyPage.size(),
            companyPage.totalElements(),
            companyPage.totalPages()
        );
    }

    public CompanyStatsResponse getStatistics() {
        return authServiceClient.getCompanyStats();
    }
}
