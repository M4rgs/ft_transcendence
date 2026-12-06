package app.controller;

import org.springframework.web.bind.annotation.RestController;
import app.repository.UserRepository;
import app.service.RestClientConfig;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import app.model.WorkerRequest;
import app.model.WorkerContactRequest;
import org.springframework.http.ResponseEntity;
import app.model.User;
import app.model.LocationResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpHeaders;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;

import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.PathVariable;

import java.io.IOException;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.http.MediaType;  
import java.util.UUID;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.Files;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import org.springframework.web.bind.annotation.CookieValue;

import java.util.Map;
import java.util.Set;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;

import org.springframework.web.client.RestClient;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.Cookie;
import org.springframework.http.ResponseCookie;
import app.service.JwtService;
import app.service.emailVerification.RegistrationVerificationTokenService;

@RestController
public class WorkerAuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final JwtService jwtService;
    private final RegistrationVerificationTokenService registrationTokens;
    private final RestClient.Builder restClientBuilder;

    public WorkerAuthController(UserRepository userRepository, JwtService jwtService, RestClient.Builder restClientBuilder, RegistrationVerificationTokenService registrationTokens) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.registrationTokens = registrationTokens;
        this.restClientBuilder = restClientBuilder;

    }

    @PostMapping("/api/auth/worker/check-contact")
    public ResponseEntity<String> checkContact(@Valid @RequestBody WorkerContactRequest req) {
        StringBuilder conflicts = new StringBuilder();

        if (userRepository.findByPhone(req.phone()) != null)
            conflicts.append("Phone already in use. ");
        if (userRepository.existsByEmailIgnoreCase(req.email().trim()))
            conflicts.append("Email already in use.");

        if (conflicts.length() > 0)
            return ResponseEntity.status(409).body(conflicts.toString().trim());

        return ResponseEntity.ok("Contact details are available.");
    }

    @SuppressWarnings("unchecked")
    @PostMapping("/api/auth/worker/register")
    public ResponseEntity <String> register(@Valid @RequestBody WorkerRequest req,
            @RequestHeader(value = "X-Registration-Token", required = false) String verificationToken,
            HttpServletRequest request, HttpSession session) {

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION".equals(cookie.getName())
                        && jwtService.isValidateJwt(cookie.getValue())) {
                    return ResponseEntity.status(409).body("You are already logged in");
                }
            }
        }

        Map<String, String> oauth = (Map<String, String>) session.getAttribute("OAUTH_SIGNUP");

        boolean isOauth = oauth != null && (req.getPassword() == null || req.getPassword().isBlank());

        String email = isOauth ? oauth.get("email") : req.getEmail();

        if (!isOauth) {
            if (req.getPassword() == null || !req.getPassword().equals(req.getConfirmPassword()))
                return ResponseEntity.status(400).body("Passwords do not match.");
        }

        if (userRepository.findByPhone(req.getPhone()) != null)
            return ResponseEntity.status(409).body("Phone already exists.");
        if (userRepository.findByEmail(email) != null)
            return ResponseEntity.status(409).body("Email already exists.");

        if (!isOauth) {
            registrationTokens.consume(verificationToken, email);
        }

        User user = new User(
            req.getPhone(),
            email,
            "worker",
            isOauth ? null : encoder.encode(req.getPassword())
        );

        if (isOauth && oauth.get("googleId") != null)
            user.setGoogleId(oauth.get("googleId"));

        userRepository.save(user);

        if (isOauth)
            session.removeAttribute("OAUTH_SIGNUP");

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
        String certificatePath = req.getCertificate();
        String nationalId = req.getNationalId();

        try 
        {
            restClientBuilder.build()
                .post()
                .uri(
                    "http://worker-service:8889/api/worker/initialize/{id}?firstName={firstName}&lastName={lastName}&phone={phone}&email={email}&profession={profession}&location={location}&latitude={latitude}&longitude={longitude}&primarySkills={primarySkills}&maximumRate={maximumRate}&minimumRate={minimumRate}&experience={experience}&createdAt={createdAt}&certificatePath={certificatePath}&nationalId={nationalId}",
                    user.getId(),
                    firstName,
                    lastName,
                    phone,
                    email,
                    profession,
                    location,
                    latitude,
                    longitude,
                    primarySkills,
                    maximumRate,
                    minimumRate,
                    experience,
                    createdAt,
                    certificatePath,
                    nationalId
                )
                .retrieve()
                .toBodilessEntity();
        } 
        catch (Exception e) 
        {
            userRepository.delete(user);
            return ResponseEntity.status(400).body("Worker initialization failed");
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

    @Value("${ipgeolocation.api-key}")
    private String apiKey;

    @GetMapping("/api/auth/worker/getCity")
    public ResponseEntity<?> getWorkerCity() {
        try {
            String url = "https://api.ipgeolocation.io/v3/ipgeo?apiKey=" + apiKey + "&include=*";

            RestTemplate restTemplate = new RestTemplate();

            Map<?, ?> response = restTemplate.getForObject(url, Map.class);
            Map<?, ?> location = (Map<?, ?>) response.get("location");

            LocationResponse result = new LocationResponse(
                (String) location.get("city"),
                Double.valueOf((String) location.get("latitude")),
                Double.valueOf((String) location.get("longitude"))
            );

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(400).body(e.getMessage());
        }
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidation(MethodArgumentNotValidException e) {
        return ResponseEntity.badRequest()
            .body(e.getBindingResult().getFieldError().getDefaultMessage());
    }

    @PostMapping("/api/auth/changepass")
    public ResponseEntity<String> changePassword(@RequestBody Map<String, String> requestBody, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        String oldPassword = requestBody.get("oldPassword");
        String newPassword = requestBody.get("newPassword");

        Long userId = Long.parseLong(jwtService.getUserId(token));
        User user = userRepository.findById(userId).orElse(null);

        if (user == null)
            return ResponseEntity.status(404).body("User not found");

        if (!encoder.matches(oldPassword, user.getPassword()))
            return ResponseEntity.status(400).body("Old password is incorrect");

        if (encoder.matches(newPassword, user.getPassword()))
            return ResponseEntity.status(400).body("New password cannot be the same as the old password");

        user.setPassword(encoder.encode(newPassword));
        userRepository.save(user);

        return ResponseEntity.ok("Password changed successfully");
    }

    @PostMapping(value = "/api/auth/worker/certificate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> uploadCertificate(@RequestParam("file") MultipartFile file) throws IOException {
    
        if (file.isEmpty())
            return ResponseEntity.badRequest().body("Please select a certificate!");
    
        if (!"application/pdf".equals(file.getContentType()))
            return ResponseEntity.badRequest().body("Only PDF files are allowed");
    
        String filename = UUID.randomUUID() + ".pdf";
        Path directory = Paths.get("/app/uploads/certificates/");
        Files.createDirectories(directory);
    
        Path newPath = directory.resolve(filename);
        Files.copy(file.getInputStream(), newPath);
    
        return ResponseEntity.ok("/api/auth/worker/certificate/" + filename);
    }

    @GetMapping("/api/auth/worker/certificate/{filename:.+}")
    public ResponseEntity<Resource> getCertificate(@PathVariable String filename, @CookieValue(value = "SESSION", required = false) String token) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).build();

        String role = jwtService.getRole(token);

        if (!"admin".equals(role))
            return ResponseEntity.status(403).build();

        Path directory = Paths.get("/app/uploads/certificates/").toAbsolutePath().normalize();

        Path file = directory.resolve(filename).normalize();

        if (!file.startsWith(directory) || !Files.isRegularFile(file))
            return ResponseEntity.notFound().build();

        Resource resource = new UrlResource(file.toUri());

        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"").body(resource);
    }

}