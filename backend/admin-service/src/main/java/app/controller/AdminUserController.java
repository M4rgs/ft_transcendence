package app.controller;

import jakarta.servlet.http.Cookie;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

import app.dto.UserGrowthResponse;
import app.service.AdminGuard;
import app.service.AdminUserService;
import app.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;

@RestController 
@RequestMapping("/api/admin/users")
public class AdminUserController {
    private final AdminGuard adminGuard;
    private final JwtService jwtService;
    private final AdminUserService adminService;

    public AdminUserController(AdminGuard adminGuard, JwtService jwtService, AdminUserService adminService)
    {
        this.adminGuard = adminGuard;
        this.jwtService = jwtService;
        this.adminService = adminService;
    }

    @GetMapping
    public ResponseEntity<?> getUsers(HttpServletRequest request, 
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "50") int size) 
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
        return ResponseEntity.ok(adminService.getUsers(role, status, search, page, size));
    } 

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(HttpServletRequest request) 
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
        return ResponseEntity.ok(adminService.getUserStats());
    }  
    @PatchMapping("/{id}/ban")
    public ResponseEntity<?> ban(@PathVariable Long id, HttpServletRequest request) 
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
        String adminIdStr = jwtService.getUserId(token);
        Long adminId = Long.parseLong(adminIdStr);
        return ResponseEntity.ok(adminService.banUser(adminId, id));
    } 
    @PatchMapping("/{id}/unban")
    public ResponseEntity<?> unban(@PathVariable Long id, HttpServletRequest request) 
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
        String adminIdStr = jwtService.getUserId(token);
        Long adminId = Long.parseLong(adminIdStr);
        return ResponseEntity.ok(adminService.unbanUser(adminId, id));
    }  

    @GetMapping("/growth")
    public ResponseEntity<List<UserGrowthResponse>> getUserGrowth(HttpServletRequest request, 
            @RequestParam(defaultValue = "6") int months)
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
        return ResponseEntity.ok(adminService.getUserGrowth(months));
    }

}