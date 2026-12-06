package app.service;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import app.dto.WorkerVerificationStatsResponse;
import app.model.AdminActionLog;
import app.model.WorkerVerificationPageResponse;
import app.repository.AdminActionLogRepository;

@Service
public class AdminVerificationService {
    private final WorkerServiceClient workerClient;
    private final AdminActionLogRepository logRepo;

    public AdminVerificationService(WorkerServiceClient workerClient, AdminActionLogRepository logRepo)
    {
        this.workerClient = workerClient;
        this.logRepo = logRepo;
    }

    public WorkerVerificationPageResponse getPendingVerifications(int page, int size)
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

        return workerClient.getPendingVerifications(page, size);
    }

    public WorkerVerificationStatsResponse getVerificationStats()
    {
        return workerClient.getVerificationStats();
    }

    private void log(Long adminId, String action, Long targetId, String reason) 
    {
        AdminActionLog entry = new AdminActionLog();
        entry.setAdminId(adminId);
        entry.setAction(action);
        entry.setTargetType("worker");
        entry.setTargetId(targetId);
        entry.setReason(reason);
        logRepo.save(entry);
    }

    public String approveVerification(Long adminId, Long workerId, String token)
    {
        String result = workerClient.approveVerification(workerId, token);
        log(adminId, "APPROVE_VERIFICATION", workerId, null);
        return result;
    }

    public String rejectVerification(Long adminId, Long workerId, String reason, String token)
    {
        if (reason == null || reason.isBlank()) 
        {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"rejection reason is required");
        }
        if (reason.length() > 1000) 
        {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"rejection reason must not exceed 1000 characters");
        }
        String result = workerClient.rejectVerification(workerId, token);
        log(adminId, "REJECT_VERIFICATION", workerId, reason);
        return result;
    }
    
}
