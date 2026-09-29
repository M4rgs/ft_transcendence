package app.controller;

import app.model.CustomerRequest;
import app.model.Customer;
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

    private ResponseEntity <String> validate(CustomerRequest req) {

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

    @PostMapping("/api/auth/customer/register")
    public ResponseEntity <String> register(@RequestBody CustomerRequest req, HttpServletRequest request, HttpServletResponse response) {
        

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

}