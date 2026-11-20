package app.controller;

import app.dto.AdminCustomerPageResponse;
import app.dto.CustomerStatsResponse;
import app.service.AdminCustomerService;
import app.service.AdminGuard;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController 
{
    private final AdminGuard adminGuard;
    private  final AdminCustomerService adminCustomerService;

    public AdminCustomerController(AdminGuard adminGuard, AdminCustomerService adminCustomerService)
    {
        this.adminGuard = adminGuard;
        this.adminCustomerService = adminCustomerService;
    }    
    @GetMapping
    public ResponseEntity<AdminCustomerPageResponse> getCustomers(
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
            adminCustomerService.getCustomers(page, size)
        );
    }
    @GetMapping("/stats")
    public ResponseEntity<CustomerStatsResponse> getCustomerStats(HttpServletRequest request)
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
            adminCustomerService.getCustomerStats()
        );
    }
    


    
}
