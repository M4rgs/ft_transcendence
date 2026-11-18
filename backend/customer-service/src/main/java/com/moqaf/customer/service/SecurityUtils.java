package com.moqaf.customer.service;

import com.moqaf.customer.service.JwtService;

import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor
public class SecurityUtils {

    private final JwtService jwtService;
    
    public Long extractCustomerId(HttpServletRequest request) {

        String token = null;

        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("SESSION".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        if (token == null || token.isBlank()) {
            String authHeader = request.getHeader("Authorization");

            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                token = authHeader.substring(7);
            }
        }

        if (token == null || token.isBlank() ||
            !jwtService.isValidateJwt(token)) {
            return null;
        }

        String role = jwtService.getRole(token);

        if (!"CUSTOMER".equalsIgnoreCase(role)) {
            return null;
        }

        return Long.parseLong(jwtService.getUserId(token));
    }
}
