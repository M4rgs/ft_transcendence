package app.controller;

import jakarta.servlet.http.Cookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import app.dto.AdminActionLogResponse;

import app.service.AdminPlatformService;
import jakarta.servlet.http.HttpServletRequest;
import app.service.AdminGuard;

@RestController
@RequestMapping("/api/admin/platform")
public class AdminPlatformController 
{
    private final AdminPlatformService platformService;
    private final AdminGuard adminGuard;

    public AdminPlatformController(AdminPlatformService platformService, AdminGuard adminGuard)
    {
        this.platformService = platformService;
        this.adminGuard = adminGuard;
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AdminActionLogResponse>> getAuditlogs(HttpServletRequest request)
    {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if ("SESSION".equals(c.getName())) {
                    token = c.getValue();
                    break;
                }
            }
        }
        adminGuard.check(token);
        return ResponseEntity.ok(platformService.getRecentAuditLogs());
    }
    



}
