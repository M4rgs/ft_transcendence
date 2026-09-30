package app.controller;

import app.model.CustomerRequest;
import app.model.User;
import app.repository.CustomerRepository;
import app.service.JwtService;

import jakarta.validation.Valid;


import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;
@RestController
public class CustomerAuthController {

    private final CustomerRepository customerRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public CustomerAuthController(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }


    @PostMapping("/api/auth/customer/register")
    public ResponseEntity <String> register(@Valid @RequestBody CustomerRequest req, HttpServletRequest request, HttpServletResponse response) {
        

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName()) && JwtService.isValidateJwt(cookie.getValue()))
                                return ResponseEntity.status(409).body("You are already logged in");
            }
        }
        
        if (!req.getPassword().equals(req.getConfirmpassword()))
            return ResponseEntity.status(400).body("Passwords do not match.");

        if (customerRepository.findByPhone(req.getPhonenumber()) != null)
            return ResponseEntity.status(409).body("Phone already exists.");

        if (customerRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already exists.");

        User user = new User(
                req.getPhonenumber(),
                req.getEmail(),
                "customer",
                encoder.encode(req.getPassword())
        );

        customerRepository.save(user);
        String token = JwtService.generateToken(user.getEmail(), user.getRole());

        ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

        response.addHeader("Set-Cookie", cookie.toString());

        return ResponseEntity.ok("Registration completed!");
    }


    @GetMapping("/api/auth/me")
    public ResponseEntity<String> me(HttpServletRequest request) {
    
        Cookie[] cookies = request.getCookies();
    
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())
                        && JwtService.isValidateJwt(cookie.getValue())) {
                        
                    return ResponseEntity.ok("Authenticated");
                }
            }
        }
    
        return ResponseEntity.status(401).body("Not authenticated");
    }

}