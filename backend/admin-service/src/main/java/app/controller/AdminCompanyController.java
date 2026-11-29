package app.controller;

import app.dto.AdminCompanyPageResponse;
import app.dto.CompanyStatsResponse;
import app.service.AdminCompanyService;
import app.service.AdminGuard;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/companies")
public class AdminCompanyController {

    private final AdminCompanyService companyService;
    private final AdminGuard adminGuard;

    public AdminCompanyController(
            AdminCompanyService companyService,
            AdminGuard adminGuard) {
        this.companyService = companyService;
        this.adminGuard = adminGuard;
    }

    @GetMapping
    public ResponseEntity<AdminCompanyPageResponse> getCompanies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            HttpServletRequest request) {
        String token = null;
        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        adminGuard.check(token);
        return ResponseEntity.ok(companyService.getCompanies(page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<CompanyStatsResponse> getCompanyStatistics(
            HttpServletRequest request) {
        String token = null;
        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        adminGuard.check(token);
        return ResponseEntity.ok(companyService.getStatistics());
    }
}
