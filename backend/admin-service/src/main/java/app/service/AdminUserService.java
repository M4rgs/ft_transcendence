package app.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import app.dto.UserGrowthResponse;
import app.dto.UserView;
import app.model.AdminActionLog;
import app.model.UserPageResponse;
import app.repository.AdminActionLogRepository;
import app.model.UserStatsResponse;

@Service 
public class AdminUserService {

    private AuthServiceClient authClient;
    private AdminActionLogRepository logRepo; 

    public AdminUserService(AuthServiceClient authClient, AdminActionLogRepository logRepo) {
        this.authClient = authClient;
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
        return authClient.getUsers(role, status, search, page, size);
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