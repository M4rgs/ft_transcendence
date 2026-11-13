package app.controller;

import app.dto.AdminWorkerPageResponse;
import app.service.AdminGuard;
import app.service.AdminWorkerService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/workers")
public class AdminWorkerController {

    private final AdminWorkerService workerService;
    private final AdminGuard adminGuard;

    public AdminWorkerController(
            AdminWorkerService workerService,
            AdminGuard adminGuard)
    {
        this.workerService = workerService;
        this.adminGuard = adminGuard;
    }

    @GetMapping
    public ResponseEntity<AdminWorkerPageResponse> getWorkers(
            @RequestParam(required = false) String status,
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
            workerService.getWorkers(status, page, size)
        );
    }
}