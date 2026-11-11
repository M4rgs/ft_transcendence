package app.controller;

import app.model.CustomerRequest;
import app.model.User;
import app.repository.UserRepository;
import app.service.JwtService;
import app.model.InitializeCustomerRequest

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import org.springframework.web.client.RestClient;

@RestController
public class CustomerAuthController {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final RestClient.Builder restClientBuilder;
    private final InitializeCustomerRequest initializeCustomerRequest;

    public CustomerAuthController(UserRepository userRepository, JwtService jwtService, InitializeCustomerRequest initializeCustomerRequest) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.initializeCustomerRequest = initializeCustomerRequest;
    }


    @PostMapping("/api/auth/customer/register")
    public ResponseEntity <String> register(@Valid @RequestBody CustomerRequest req, HttpServletRequest request, HttpServletResponse response) {
        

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

        User user = new User(
                req.getPhonenumber(),
                req.getEmail(),
                "customer",
                encoder.encode(req.getPassword())
        );



        InitializeCustomerRequest customerRequest = new InitializeCustomerRequest();

        customerRequest.setId(user.getId());
        customerRequest.setFirstName(firstName);
        customerRequest.setLastName(lastName);
        customerRequest.setPhonenumber(phonenumber);
        customerRequest.setEmail(email);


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

        userRepository.save(user);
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

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidation(MethodArgumentNotValidException e) {
        return ResponseEntity.badRequest()
            .body(e.getBindingResult().getFieldError().getDefaultMessage());
    }

}