package com.moqaf.customer.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor
public class SecurityUtils {

    private final JwtService jwtService;
    
    public Long extractCustomerId(HttpServletRequest request) {

        String token = getSessionToken(request);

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

    public void requireAdminOrWorker(HttpServletRequest request) {
        String token = requireSession(request);
        String role = jwtService.getRole(token);
        if (!"admin".equalsIgnoreCase(role) && !"worker".equalsIgnoreCase(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin or worker access required");
        }
    }

    public String requireSession(HttpServletRequest request) {
        String token = getSessionToken(request);
        if (token == null || token.isBlank() || !jwtService.isValidateJwt(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or missing session");
        }
        return token;
    }

    public String getSessionToken(HttpServletRequest request) {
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

        return token;
    }
}
