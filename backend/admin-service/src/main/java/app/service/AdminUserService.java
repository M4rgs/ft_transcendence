package app.service;

import java.util.Map;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AdminCompanyView;
import app.dto.AdminCustomerView;
import app.dto.AdminWorkerView;
import app.dto.UserGrowthResponse;
import app.dto.UserView;
import app.model.AdminActionLog;
import app.model.UserPageResponse;
import app.repository.AdminActionLogRepository;
import app.model.UserStatsResponse;

@Service 
public class AdminUserService {

    private final AuthServiceClient authClient;
    private final CustomerServiceClient customerClient;
    private final WorkerServiceClient workerClient;
    private  final CompanyServiceClient companyClient;
    private final AdminActionLogRepository logRepo;

    public AdminUserService(
        AuthServiceClient authClient,
        CustomerServiceClient customerClient,
        WorkerServiceClient workerClient,
        CompanyServiceClient companyClient,
        AdminActionLogRepository logRepo
    ) {
        this.authClient = authClient;
        this.customerClient = customerClient;
        this.workerClient = workerClient;
        this.companyClient = companyClient;
        this.logRepo = logRepo;
    }

    private void log(Long adminId, String action, Long targetId, String reason) 
    {
        AdminActionLog entry = new AdminActionLog();
        entry.setAdminId(adminId);
        entry.setAction(action);
        entry.setTargetType("user");
        entry.setTargetId(targetId);
        entry.setReason(reason);
        logRepo.save(entry);
    }

    public UserStatsResponse getUserStats() {
        return authClient.getUserStats();
    }

    public UserPageResponse getUsers(String role, String status, String search, int page, int size)
    {
        if (status != null && !status.isBlank() && !"active".equals(status) && !"banned".equals(status)) 
        {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status must be banned or active");
        }

        if (page < 0 || size <= 0) 
        {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "page must be >= 0 and size must be >= 1");
        }

        if (size > 100)
            size = 100;
        UserPageResponse userPage = authClient.getUsers(
            role,
            status,
            search,
            page,
            size
        );

        List<UserView> users = userPage.data();
        List<Long> customerIds = users.stream()
            .filter(user -> "customer".equalsIgnoreCase(user.getRole()))
            .map(UserView::getId)
            .toList();
        List<Long> workerIds = users.stream()
            .filter(user -> "worker".equalsIgnoreCase(user.getRole()))
            .map(UserView::getId)
            .toList();

        List<Long> companyIds = users.stream()
            .filter(user -> "company".equalsIgnoreCase(user.getRole()))
            .map(UserView::getId)
            .toList();

        Map<Long, AdminCustomerView> customersById = customerIds.isEmpty()
            ? Map.of()
            : customerClient.getCustomersByUserIds(customerIds)
                .customers()
                .stream()
                .collect(Collectors.toMap(
                    AdminCustomerView::userId,
                    Function.identity()
                ));

        Map<Long, AdminWorkerView> workersById = workerIds.isEmpty()
            ? Map.of()
            : workerClient.getWorkersByIds(workerIds)
                .stream()
                .collect(Collectors.toMap(
                    AdminWorkerView::id,
                    Function.identity()
                ));


        Map<Long, AdminCompanyView> companyById = companyIds.isEmpty()
            ? Map.of()
            : companyClient.getCompanyrsByUserIds(companyIds)
                .companies()
                .stream()
                .collect(Collectors.toMap(
                    AdminCompanyView::userId,
                    Function.identity()
                ));

        for (UserView user : users) {
            if ("customer".equalsIgnoreCase(user.getRole())) {
                user.setCustomerDetails(customersById.get(user.getId()));
            } else if ("worker".equalsIgnoreCase(user.getRole())) {
                user.setWorkerDetails(workersById.get(user.getId()));
            } else if ("company".equalsIgnoreCase(user.getRole())) {
                user.setCompanyDetails(companyById.get(user.getId()));
            }
        }

        return userPage;
    }

    public UserView banUser(Long adminId, Long userId)
    {
        if (adminId.equals(userId)) 
        {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "admin cannot ban themselves"
            );
        }
        UserView result = authClient.banUser(userId);
        log(adminId, "BAN_USER", userId, null);
        return result;
    }
    public UserView unbanUser(Long adminId, Long userId)
    {
        if (adminId.equals(userId)) 
        {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "admin cannot unban themselves"
            );
        }
        UserView result = authClient.unbanUser(userId);
        log(adminId, "UNBAN_USER", userId, null);
        return result;
    }

    public List<UserGrowthResponse> getUserGrowth(int months)
    {
        return authClient.getUserGrowth(months);
    }
}
