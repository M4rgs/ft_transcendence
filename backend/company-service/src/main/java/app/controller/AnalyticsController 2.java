package app.controller;

import app.dto.AnalyticsResponse;
import app.service.AnalyticsService;
import app.service.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/company/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final JwtService jwtService;

    public AnalyticsController(AnalyticsService analyticsService, JwtService jwtService) {
        this.analyticsService = analyticsService;
        this.jwtService = jwtService;
    }

    private ResponseEntity<Void> validateCompany(String token) {
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (!"company".equals(jwtService.getRole(token)))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return null;
    }

    private Long getCompanyId(String token) {
        return Long.parseLong(jwtService.getUserId(token));
    }

    @GetMapping
    public ResponseEntity<?> getAnalytics(
            @CookieValue(value = "SESSION", required = false) String token) {
        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        try {
            AnalyticsResponse response = analyticsService.getAnalytics(getCompanyId(token), token);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to fetch analytics: " + e.getMessage());
        }
    }
}