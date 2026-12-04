package app.controller;

import app.service.AnalyticsService;
import app.service.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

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
            @CookieValue(value = "SESSION", required = false) String token,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        if (startDate == null && endDate == null) {
            endDate = LocalDate.now(ZoneId.of("Africa/Casablanca"));
            startDate = endDate.minusDays(29);
        }
        if (startDate == null || endDate == null || endDate.isBefore(startDate)
                || ChronoUnit.DAYS.between(startDate, endDate) >= 366) {
            return ResponseEntity.badRequest().body("Choose a valid date range of up to 366 days.");
        }

        try {
            return ResponseEntity.ok(analyticsService.getAnalytics(getCompanyId(token), token, startDate, endDate));
        } catch (ResponseStatusException exception) {
            return ResponseEntity.status(exception.getStatusCode()).body(exception.getReason());
        }
    }
}
