package app.controller;

import app.model.LoginRequest;
import app.model.Customer;
import app.model.ProfileRequest;
import app.repository.CustomerRepository;
import app.service.JwtService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.regex.Pattern;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;
@RestController
public class CustomerAuthController {

    private final CustomerRepository customerRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,6}$");
    
    private static final Pattern SPECIAL_CHAR_PATTERN =
            Pattern.compile(".*[!@#$%^&*()].*");
    
    public static boolean isValidName(String str) {
        if (str.length() < 2 || str.length() > 10)
            return false;
        return str.matches("^[a-zA-Z]+$");
    }

    public CustomerAuthController(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    private ResponseEntity <String> validate(LoginRequest req) {

        if (req.getConfirmpassword() == null ||
            req.getPassword() == null ||
            req.getPhonenumber() == null ||
            req.getFirstname() == null ||
            req.getEmail() == null ||
            req.getLastname() == null)
            return ResponseEntity.status(400).body("Json request is missing !");
    
        if (req.getConfirmpassword().isBlank() ||
            req.getPassword().isBlank() ||
            req.getPhonenumber().isBlank() ||
            req.getFirstname().isBlank() ||
            req.getEmail().isBlank() ||
            req.getLastname().isBlank())
            return ResponseEntity.status(400).body("Please don't leave any field empty!");

        if (!isValidName(req.getFirstname()) || !isValidName(req.getLastname()))
            return ResponseEntity.status(400).body("Invalid Name.");

        if (req.getPhonenumber().length() != 13)
            return ResponseEntity.status(400).body("Invalid phone number..");
        
        if (!EMAIL_PATTERN.matcher(req.getEmail()).matches())   
            return ResponseEntity.status(400).body("Wrong Email format.");

        if (req.getPassword().length() < 8 || req.getPassword().length() > 15)
            return ResponseEntity.status(400).body("Password must be between 8 and 15 characters.");

        if (!(req.getConfirmpassword().equals(req.getPassword())))
            return ResponseEntity.status(400).body("Password and confirm password are not the same.");

        if (!SPECIAL_CHAR_PATTERN.matcher(req.getPassword()).matches())
            return ResponseEntity.status(400).body("Password must contain at least one special character.");
        
        if (customerRepository.findByPhone(req.getPhonenumber()) != null)
            return ResponseEntity.status(409).body("Phone already exists.");

        if (customerRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already exists.");

        return null;
    }
    // Ba9i khasni nsayb wa7 route l GET /api/auth/me hwa lwl nchof wach deja logged in , si non rah ghaydoz l had post mapper, si oui rah gha redirect l home page !!
    @PostMapping("/api/auth/customer/register")
    public ResponseEntity <String> register(@RequestBody LoginRequest req, HttpServletRequest request, HttpServletResponse response) {
        

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cook : cookies) {
                if (cook.getName().equals("SESSION")) {
                    if (JwtService.isValidateJwt(cook.getValue())) {
                        return ResponseEntity.status(409).body("You are already logged in");
                    }
                }
            }
        }

        ResponseEntity error = validate(req);
        if (error != null)
            return error;

        Customer customer = new Customer(
                req.getPhonenumber(),
                req.getFirstname(),
                req.getLastname(),
                req.getEmail(),
                "customer",
                encoder.encode(req.getPassword())
        );

        customerRepository.save(customer);
        String token = JwtService.generateToken(customer.getEmail(), customer.getRole());

        ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

        response.addHeader("Set-Cookie", cookie.toString());
        // response.sendRedirect("http://localhost:5173/");
        // ProfileRequest profile = new ProfileRequest();

        // profile.setUserId(user.getId());
        // profile.setFirstName(req.getFirstname());
        // profile.setUsername(req.getUsernameee());
        // profile.setLastName(req.getLastname());

        // RestClient client = RestClient.create();
        // try {
        //     client.post()
        //         .uri("http://user-service:8888/internal/users")
        //         .body(profile)
        //         .retrieve()
        //         .toBodilessEntity();
        // }
        // catch (Exception e) {
        //     userRepository.delete(user);
        //     return ResponseEntity.status(500).body("Could not create profile.");
        // }
        return ResponseEntity.ok("Reisteration completed !\nPlease login");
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

    // @PostMapping("/api/auth/login")
    // public ResponseEntity <String> login(@RequestBody LoginRequest req, HttpServletResponse response) {
        
    //     User user = userRepository.findByUsername(req.getUsernameee());

    //     if (user == null || req.getPassword() == null)
    //         return ResponseEntity.status(400).body("Invalid username or password.");

    //     if (!encoder.matches(req.getPassword(), user.getPassword()))
    //         return ResponseEntity.status(400).body("Invalid username or password.");

    //     String token = JwtService.generateToken(
    //                     user.getUsername(),
    //                     user.getEmail()
    //                 );

    //     ResponseCookie cookie = ResponseCookie.from("SESSION", token)
    //         .httpOnly(true)
    //         .secure(false)
    //         .path("/")
    //         .sameSite("Strict")
    //         .maxAge(60 * 60 * 24)
    //         .build();

    //     response.addHeader("Set-Cookie", cookie.toString());

    //     return ResponseEntity.ok("Welcome " + user.getUsername() + " !");
    // }
}