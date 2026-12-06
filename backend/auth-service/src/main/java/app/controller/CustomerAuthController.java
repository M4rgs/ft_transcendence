package app.controller;

import app.model.CustomerRequest;
import app.model.CustomerChangePasswordRequest;
import app.model.User;
import app.repository.UserRepository;
import app.service.JwtService;
import app.service.emailVerification.RegistrationVerificationTokenService;
import app.model.InitializeCustomerRequest;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import org.springframework.web.client.RestClient;

@RestController
public class CustomerAuthController {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final RegistrationVerificationTokenService registrationTokens;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final RestClient.Builder restClientBuilder;

    public CustomerAuthController(UserRepository userRepository, JwtService jwtService, RestClient.Builder restClientBuilder, RegistrationVerificationTokenService registrationTokens) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.registrationTokens = registrationTokens;
        this.restClientBuilder = restClientBuilder;
    }


    @PostMapping("/api/auth/customer/register")
    public ResponseEntity <String> register(@Valid @RequestBody CustomerRequest req,
            @RequestHeader(value = "X-Registration-Token", required = false) String verificationToken,
            HttpServletRequest request, HttpServletResponse response) {
        

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName()) && jwtService.isValidateJwt(cookie.getValue()))
                                return ResponseEntity.status(409).body("You are already logged in");
            }
        }
        
        if (!req.getPassword().equals(req.getConfirmpassword()))
            return ResponseEntity.status(400).body("Passwords do not match.");

        if (userRepository.findByPhone(req.getPhonenumber()) != null)
            return ResponseEntity.status(409).body("Phone already exists.");

        if (userRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already exists.");

        registrationTokens.consume(verificationToken, req.getEmail());

        User user = new User(
                req.getPhonenumber(),
                req.getEmail(),
                "customer",
                encoder.encode(req.getPassword())
        );
        userRepository.save(user);


        InitializeCustomerRequest customerRequest = new InitializeCustomerRequest();

        customerRequest.setId(user.getId());
        customerRequest.setFirstname(req.getFirstname());
        customerRequest.setLastName(req.getLastname());
        customerRequest.setPhonenumber(req.getPhonenumber());
        customerRequest.setEmail(req.getEmail());


        try{
            restClientBuilder.build()
            .post()
            .uri("http://customer-service:8891/api/customer/initialize")
            .body(customerRequest)
            .retrieve()
            .toBodilessEntity();
        }
        catch(Exception e){
            userRepository.delete(user);
            return ResponseEntity.status(503).body("Worker initialization failed");
        }

        String token = jwtService.generateToken(user.getId() , user.getEmail(), user.getRole());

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

    @PutMapping("/api/auth/customer/change-password")
    public ResponseEntity<String> changePassword(
            @CookieValue(value = "SESSION", required = false) String token,
            @Valid @RequestBody CustomerChangePasswordRequest request) {
                
        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(401).body("Your session has expired. Please sign in again.");
        }
        if (!"customer".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(403).body("Customer access required.");
        }

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        User user = userRepository.findById(customerId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).body("Your session has expired. Please sign in again.");
        }
        if (!"customer".equals(user.getRole()) || user.isBanned()) {
            return ResponseEntity.status(403).body("Customer access required.");
        }

        String savedPassword = user.getPassword();
        if (savedPassword == null || savedPassword.isBlank()) {
            return ResponseEntity.status(409).body("This account does not have a password to change.");
        }
        if (!encoder.matches(request.currentPassword(), savedPassword)) {
            return ResponseEntity.status(422).body("Your current password is incorrect.");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            return ResponseEntity.badRequest().body("Choose a password different from your current one.");
        }

        if (userRepository.updateCustomerPassword(customerId, savedPassword, encoder.encode(request.newPassword())) == 0) {
            return ResponseEntity.status(409).body("Your account changed. Please try again.");
        }
        return ResponseEntity.ok("Password changed successfully.");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidation(MethodArgumentNotValidException e) {
        return ResponseEntity.badRequest()
            .body(e.getBindingResult().getFieldError().getDefaultMessage());
    }
}