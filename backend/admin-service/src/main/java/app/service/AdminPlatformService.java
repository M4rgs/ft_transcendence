package app.service;

import org.springframework.stereotype.Service;
import app.repository.AdminActionLogRepository;

import java.util.List;
import app.dto.AdminActionLogResponse;

@Service 
public class AdminPlatformService 
{
    private final AdminActionLogRepository logRepository;

    public AdminPlatformService(AdminActionLogRepository logRepository)
    {
        this.logRepository = logRepository;
    }

    public  List<AdminActionLogResponse> getRecentAuditLogs()
    {
        return logRepository.findTop10ByOrderByCreatedAtDesc().stream().map(AdminActionLogResponse::from).toList();
    }


}
