package app.controller;

import jakarta.servlet.http.Cookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import app.dto.WorkerVerificationStatsResponse;
import app.model.WorkerVerificationPageResponse;
import app.service.AdminGuard;
import app.service.AdminVerificationService;
import app.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;

@RestController 
public class AdminVerificationController {
    private final AdminGuard adminGuard;
    private final JwtService jwtService;
    private final AdminVerificationService verificationService;

    public AdminVerificationController(AdminGuard adminGuard, JwtService jwtService, AdminVerificationService verificationService)
    {
        this.adminGuard = adminGuard;
        this.jwtService = jwtService;
        this.verificationService = verificationService;
    }


    @GetMapping("/api/admin/verifications")
    public ResponseEntity<WorkerVerificationPageResponse> getPending(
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

        return ResponseEntity.ok(
            verificationService.getPendingVerifications(page, size)
        );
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
        adminGuard.check(token);
        String adminIdStr = jwtService.getUserId(token);
        Long adminId = Long.parseLong(adminIdStr);
        return ResponseEntity.ok(verificationService.approveVerification(adminId, id, token));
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
        adminGuard.check(token);
        String adminIdStr = jwtService.getUserId(token);
        Long adminId = Long.parseLong(adminIdStr);
        return ResponseEntity.ok(verificationService.rejectVerification(adminId, id, body.getReason(), token));
    }
    @GetMapping("/api/admin/verifications/stats")
    public ResponseEntity<WorkerVerificationStatsResponse> getStats(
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
        return ResponseEntity.ok(verificationService.getVerificationStats());
    }
}
