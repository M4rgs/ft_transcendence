package app.controller;

import app.model.CompanyRequest;
import app.model.User;
import app.repository.UserRepository;
import  app.service.JwtServiceCompany;

import jakarta.validation.Valid;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
public class CompanyAuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public CompanyAuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/api/auth/company/register")
    public ResponseEntity<String> register(@Valid @RequestBody CompanyRequest req, HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();


        if (cookies != null)
        {
            for(Cookie cookie: cookies)
            {
                if ("SESSION".equals(cookie.getName()) && JwtServiceCompany.isValidateJwt(cookie.getValue()))
                                return ResponseEntity.status(409).body("ALREADY_LOGGED_IN");
            }
        }
        if (!req.getPassword().equals(req.getConfirmpassword()))
            return ResponseEntity.status(400).body("Passwords do not match");
        if (userRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already registered");
        if (userRepository.findByPhone(req.getPhone()) != null)
            return ResponseEntity.status(409).body("Phone already registered");


        User user = new User(
            req.getPhone(),
            req.getEmail(),
            "company",
            encoder.encode(req.getPassword())
        );
        userRepository.save(user);
        String token = JwtServiceCompany.generateToken(user.getId(), user.getEmail(), user.getRole());
        ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

        return ResponseEntity.ok()
            .header("Set-Cookie", cookie.toString())
            .body("Registration completed!");
    }
    
    @GetMapping("/api/auth/company/me")
    public ResponseEntity<String> me(HttpServletRequest request) {
    
        Cookie[] cookies = request.getCookies();
    
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName()) && JwtServiceCompany.isValidateJwt(cookie.getValue())) {
                    return ResponseEntity.ok("Authenticated");
                }
            }
        }
        return ResponseEntity.status(401).body("Not authenticated");
    }
}