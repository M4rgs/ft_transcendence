package app.service;

import org.springframework.stereotype.Service;

import app.dto.VerificationView;
import app.model.AdminActionLog;
import app.repository.AdminActionLogRepository;
import java.util.List;

@Service 
public class AdminUserService {

    private AuthServiceClient authClient;
    private AdminActionLogRepository logRepo; 

    public AdminUserService(AuthServiceClient authClient, AdminActionLogRepository logRepo) {
        this.authClient = authClient;
        this.logRepo = logRepo;
    }

    public List<VerificationView> getPendingVerifications() {
        return authClient.getPendingVerifications();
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
    public String approveVerification(Long adminId, Long userId) {
        String result = authClient.approveVerification(userId);
        log(adminId, "APPROVE_VERIFICATION", userId, null);
        return result;
    }

    public String rejectVerification(Long adminId, Long userId, String reason) {
        String result = authClient.rejectVerification(userId, reason);
        log(adminId, "REJECT_VERIFICATION", userId, reason);
        return result;
    }
}
