package app.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.Cookie;
import app.dto.AdminBookingPageResponse;
import app.dto.AdminBookingKpiResponse;
import app.dto.AdminMonthlyRevenueResponse;
import app.dto.AdminBookingStatisticsResponse;
import app.service.AdminBookingService;
import app.service.AdminGuard;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/admin/bookings")
public class AdminBookingController {

    private final AdminGuard adminGuard;
    private  final AdminBookingService bookingService;

    public AdminBookingController(AdminGuard adminGuard, AdminBookingService bookingService)
    {
        this.adminGuard = adminGuard;   
        this.bookingService = bookingService;   
    }

    @GetMapping
    public ResponseEntity<AdminBookingPageResponse> getBookings(HttpServletRequest request,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) 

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
        adminGuard.check(token);
        return  ResponseEntity.ok(bookingService.getBookings(status, page, size));
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminBookingStatisticsResponse> getBookingStatistics(
            HttpServletRequest request)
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
        adminGuard.check(token);
        return ResponseEntity.ok(bookingService.getStatistics());
    }

    @GetMapping("/kpis")
    public ResponseEntity<AdminBookingKpiResponse> getBookingKpis(HttpServletRequest request)
    {
        String token = getSessionToken(request);
        adminGuard.check(token);
        return ResponseEntity.ok(bookingService.getKpis());
    }

    @GetMapping("/monthly-revenue")
    public ResponseEntity<AdminMonthlyRevenueResponse> getMonthlyRevenue(
            @RequestParam(defaultValue = "2026") int year,
            HttpServletRequest request)
    {
        String token = getSessionToken(request);
        adminGuard.check(token);
        return ResponseEntity.ok(bookingService.getMonthlyRevenue(year));
    }

    private String getSessionToken(HttpServletRequest request)
    {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())) return cookie.getValue();
            }
        }
        return null;
    }
}
