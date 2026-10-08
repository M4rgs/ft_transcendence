package app.controller;

import app.service.JwtService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MeController {

    private final JwtService jwtService;

    public MeController(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @GetMapping("/api/auth/me")
    public ResponseEntity<String> me(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return ResponseEntity.status(401).body("Not authenticated");

        for (Cookie cookie : cookies) {
            if ("SESSION".equals(cookie.getName()) && jwtService.isValidateJwt(cookie.getValue())) {
                
                String role = jwtService.getRole(cookie.getValue()); 
                               
                return ResponseEntity.ok(role);
            }
        }
        return ResponseEntity.status(401).body("Not authenticated");
    }
}