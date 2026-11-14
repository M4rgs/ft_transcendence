package app.controller;

import jakarta.servlet.http.Cookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


import app.dto.AdminActionLogPageResponse;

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
    public ResponseEntity<AdminActionLogPageResponse> getAuditLogs(
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String targetType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request)
    {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }
        adminGuard.check(token);
        return ResponseEntity.ok(platformService.getAuditLogs(action, targetType, page, size));
    }
    



}
