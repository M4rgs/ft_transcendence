
package app.controller;

import app.model.ChangePasswordRequest;
import app.model.CompanyRequest;
import app.model.User;
import app.repository.UserRepository;
import app.service.JwtService;
import app.service.emailVerification.RegistrationVerificationTokenService;

import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class CompanyAuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final JwtService jwtService;
    private final RegistrationVerificationTokenService registrationTokens;
    private final RestClient.Builder restClientBuilder;

    public CompanyAuthController(
            UserRepository userRepository,
            JwtService jwtService,
            RestClient.Builder restClientBuilder, RegistrationVerificationTokenService registrationTokens) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.registrationTokens = registrationTokens;
        this.restClientBuilder = restClientBuilder;
    }

    @PostMapping("/company/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody CompanyRequest req,
            @RequestHeader(value = "X-Registration-Token", required = false) String verificationToken,
            HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())
                        && jwtService.isValidateJwt(cookie.getValue())) {
                    return ResponseEntity.status(409).body("ALREADY_LOGGED_IN");
                }
            }
        }

        if (!req.getPassword().equals(req.getConfirmpassword())) {
            return ResponseEntity.badRequest().body("Passwords do not match");
        }
        if (userRepository.findByEmail(req.getEmail()) != null) {
            return ResponseEntity.status(409).body("Email already registered");
        }
        if (userRepository.findByPhone(req.getPhone()) != null) {
            return ResponseEntity.status(409).body("Phone already registered");
        }

        // 1. Create the Auth user
        registrationTokens.consume(verificationToken, req.getEmail());

        User user = new User(
                req.getPhone(),
                req.getEmail(),
                "company",
                encoder.encode(req.getPassword())
        );

        userRepository.save(user);

        // 2. Prepare the Company profile data
        Map<String, Object> companyData = new HashMap<>();
        companyData.put("name", req.getCompanyName());
        companyData.put("type", req.getCompanyType());
        companyData.put("phone", req.getPhone());
        companyData.put("location", req.getLocation());
        companyData.put("size", req.getCompanySize());

        // 3. Initialize the Company profile
        try {
            restClientBuilder.build()
                    .post()
                    .uri("http://company-service:8892/api/company/initialize/{id}",
                            user.getId())
                    .body(companyData)
                    .retrieve()
                    .toBodilessEntity();

        } catch (RestClientException e) {
            // Remove Auth user if Company initialization fails
            userRepository.delete(user);

            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("Could not initialize company profile. Please try again.");
        }

        // 4. Generate JWT only after successful initialization
        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole()
        );

        // 5. Create SESSION cookie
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

    @PutMapping("/company/change-password")
    public ResponseEntity<?> changePassword(
            @CookieValue(value = "SESSION", required = false) String token,
            @Valid @RequestBody ChangePasswordRequest req) {

        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Forbidden: Company access required");
        }

        Long userId = Long.parseLong(jwtService.getUserId(token));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify current password
        if (!encoder.matches(req.getCurrentPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Incorrect current password");
        }

        // Update password
        user.setPassword(encoder.encode(req.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok("Password changed successfully");
    }
}
