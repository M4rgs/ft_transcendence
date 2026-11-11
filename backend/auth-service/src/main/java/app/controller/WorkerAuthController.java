package app.controller;

import org.springframework.web.bind.annotation.RestController;
import app.repository.UserRepository;
import app.service.RestClientConfig;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.RequestBody;
import app.model.WorkerRequest;
import org.springframework.http.ResponseEntity;
import app.model.User;

import java.util.Set;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;

import org.springframework.web.client.RestClient;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;
import org.springframework.http.ResponseCookie;
import app.service.JwtService;

@RestController
public class WorkerAuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final JwtService jwtService;
    private final RestClient.Builder restClientBuilder;

    public WorkerAuthController(UserRepository userRepository, JwtService jwtService, RestClient.Builder restClientBuilder) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.restClientBuilder = restClientBuilder;

    }

    @PostMapping("/api/auth/worker/register")
    public ResponseEntity <String> register(@Valid @RequestBody WorkerRequest req, HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())
                        && jwtService.isValidateJwt(cookie.getValue())) {
                    return ResponseEntity.status(409).body("You are already logged in");
                }
            }
        }
        if (!req.getPassword().equals(req.getConfirmPassword()))
            return ResponseEntity.status(400).body("Password do not match.");
        if (userRepository.findByPhone(req.getPhone()) != null)
            return ResponseEntity.status(409).body("Phone already exists.");
        if (userRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already exists.");
            
        User user = new User (
            req.getPhone(),
            req.getEmail(),
            "worker",
            encoder.encode(req.getPassword())
        );
        userRepository.save(user);

        String firstName = req.getFirstname();
        String lastName = req.getLastname();
        String phone = req.getPhone();
        String profession;

        Set<String> profs = Set.of("Electrician", "Plumber", "Painter", "Mason", "Carpenter", "Welder", "Other");

        if (profs.contains(req.getProfession()))
            profession = req.getProfession();
        else
            profession = "Other";
    
        String location = req.getLocation();
        double latitude = req.getLatitude();
        double longitude = req.getLongitude();
        String primarySkills = req.getPrimarySkills();
        double maximumRate = req.getMaximumRate();
        double minimumRate = req.getMinimumRate();
        int experience = req.getExperience();
        LocalDate createdAt = LocalDate.now();

        try 
        {
            restClientBuilder.build()
                .post()
                .uri(
                    "http://worker-service:8889/api/worker/initialize/{id}?firstName={firstName}&lastName={lastName}&phone={phone}&profession={profession}&location={location}&latitude={latitude}&longitude={longitude}&primarySkills={primarySkills}&maximumRate={maximumRate}&minimumRate={minimumRate}&experience={experience}&createdAt={createdAt}",
                    user.getId(),
                    firstName,
                    lastName,
                    phone,
                    profession,
                    location,
                    latitude,
                    longitude,
                    primarySkills,
                    maximumRate,
                    minimumRate,
                    experience,
                    createdAt

                )
                .retrieve()
                .toBodilessEntity();
        } 
        // 
        catch (Exception e) 
        {
            userRepository.delete(user);
            return ResponseEntity.status(503).body("Worker initialization failed");
        }
        
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        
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

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidation(MethodArgumentNotValidException e) {
        return ResponseEntity.badRequest()
            .body(e.getBindingResult().getFieldError().getDefaultMessage());
    }
}

