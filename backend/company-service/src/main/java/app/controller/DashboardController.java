package app.controller;

import app.client.WorkerClient;
import app.dto.DashboardStatsResponse;
import app.dto.PlatformWorkerPageResponse;
import app.service.DashboardService;
import app.service.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/company/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;
    private final JwtService jwtService;
    private final WorkerClient workerClient;

    public DashboardController(DashboardService dashboardService, JwtService jwtService,
                               WorkerClient workerClient) {
        this.dashboardService = dashboardService;
        this.jwtService = jwtService;
        this.workerClient = workerClient;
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

    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardStats(
            @CookieValue(value = "SESSION", required = false) String token) {
        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;
        try {
            DashboardStatsResponse response = dashboardService.getDashboardStats(getCompanyId(token), token);
            return ResponseEntity.ok(response);
        } catch (ResponseStatusException error) {
            return ResponseEntity.status(error.getStatusCode()).body(error.getReason());
        }
    }

    @GetMapping("/platform-workers")
    public ResponseEntity<?> getPlatformWorkers(
            @CookieValue(value = "SESSION", required = false) String token,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;
        if (page < 0 || size < 1) return ResponseEntity.badRequest().body("Invalid page or size parameters.");
        try {
            PlatformWorkerPageResponse response = workerClient.getVerifiedWorkers(page, Math.min(size, 100));
            return ResponseEntity.ok(response);
        } catch (Exception exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body("Worker Service is currently unavailable.");
        }
    }
}
