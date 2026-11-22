package app.controller;

import app.dto.DashboardStatsResponse;
import app.dto.TopWorkerResponse;
import app.service.DashboardService;
import app.service.JwtService;
import app.service.PlatformWorkerService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/company/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final PlatformWorkerService platformWorkerService;
    private final JwtService jwtService;

    public DashboardController(
            DashboardService dashboardService,
            PlatformWorkerService platformWorkerService,
            JwtService jwtService) {

        this.dashboardService = dashboardService;
        this.platformWorkerService = platformWorkerService;
        this.jwtService = jwtService;
    }

    private ResponseEntity<Void> validateCompany(String token) {

        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .build();
        }

        return null;
    }

    private Long getCompanyId(String token) {
        return Long.parseLong(jwtService.getUserId(token));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardStats(
            @CookieValue(value = "SESSION", required = false)
            String token) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        Long companyId = getCompanyId(token);

        DashboardStatsResponse response =
                dashboardService.getDashboardStats(companyId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/platform-workers")
    public ResponseEntity<?> getPlatformWorkers(
            @CookieValue(value = "SESSION", required = false)
            String token) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        try {
            List<TopWorkerResponse> workers =
                    platformWorkerService.getPlatformWorkers();

            return ResponseEntity.ok(workers);

        } catch (RestClientException | IllegalStateException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_GATEWAY)
                    .body("Unable to retrieve workers from Worker Service");
        }
    }
}