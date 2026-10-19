package app.controller;
import java.util.List;

import jakarta.servlet.http.Cookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import app.service.AdminGuard;
import app.service.AdminUserService;
import app.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;

@RestController 
public class AdminVerificationController {
    private final AdminGuard adminGuard;
    private final JwtService jwtService;
    private final AdminUserService adminService;

    public AdminVerificationController(AdminGuard adminGuard, JwtService jwtService, AdminUserService adminService)
    {
        this.adminGuard = adminGuard;
        this.jwtService = jwtService;
        this.adminService = adminService;
    }

    
    @GetMapping("/api/admin/verifications")
    public ResponseEntity<?> getPending(HttpServletRequest request) 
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
        ResponseEntity<String> error =  adminGuard.check(token);
        if (error != null)
            return error;
        return ResponseEntity.ok(adminService.getPendingVerifications());
    }

    @PatchMapping("/api/admin/verifications/{id}/approve")
    public ResponseEntity<String> approve(@PathVariable Long id, HttpServletRequest request) {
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
        ResponseEntity<String> error = adminGuard.check(token);
        if (error != null) return error;
        String adminIdStr = jwtService.getUserId(token);
        Long adminId = Long.parseLong(adminIdStr);
        return ResponseEntity.ok(adminService.approveVerification(adminId, id));
    }

    public static class RejectRequest 
    {
        private String reason;
        
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }
    @PatchMapping("/api/admin/verifications/{id}/reject")
    public ResponseEntity<String> reject(@PathVariable Long id, @RequestBody RejectRequest body, HttpServletRequest request) {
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
        ResponseEntity<String> error = adminGuard.check(token);
        if (error != null) return error;
        String adminIdStr = jwtService.getUserId(token);
        Long adminId = Long.parseLong(adminIdStr);
        return ResponseEntity.ok(adminService.rejectVerification(adminId, id, body.getReason()));
    }
}
