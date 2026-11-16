package app.controller;

import app.model.LoginRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseCookie;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import app.model.User;
import app.repository.UserRepository;
import java.util.Map;
import java.security.cert.TrustAnchor;
import java.util.HashMap;

import app.service.JwtService;


@RestController
@RequestMapping("/api/auth")
public class LoginController {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    
    
    public  LoginController(UserRepository userRepository, JwtService jwyService){
        this.userRepository = userRepository;
        this.jwtService = jwyService;
    }

    
    // handle the logout 
    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@Valid @RequestBody LoginRequest request, HttpServletRequest req, HttpServletResponse response){

        Map<String, String> result = new HashMap<>();
        Cookie[] cookies = req.getCookies();

        if(cookies != null){
            for(Cookie cookie : cookies){
                if ("SESSION".equals(cookie.getName()) && jwtService.isValidateJwt(cookie.getValue())){
                    result.put("message", "You are already logged in");
                    result.put("role", jwtService.getRole(cookie.getValue()));
                    return (ResponseEntity.ok(result));
                }
            }
        }

        User user = userRepository.findByEmail(request.getEmail());

        if (user == null){

            Map<String, String> error = new HashMap<>();
            error.put("message", "Invalid email or password");
            return ResponseEntity.status(401).body(error);
        }

        if (!encoder.matches(request.getPassword(), user.getPassword())){
            Map<String, String> error = new HashMap<>();
            error.put("message", "Invalid email or password");
            return ResponseEntity.status(401).body(error);
        }

        if (user.isBanned()){
            Map<String, String> error = new HashMap<>();
            error.put("message", "This account has been banned for violating our platform's Terms of Service. If you believe this was a mistake, please contact support");
            return ResponseEntity.status(403).body(error); 
        }
        
        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());

        ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                        .httpOnly(true)
                        .secure(false)
                        .path("/")
                        .sameSite("Strict")
                        .maxAge(60 * 60 * 24)
                        .build();
        
        response.addHeader("Set-Cookie", cookie.toString());

        
        result.put("message", "Login successful");
        result.put("role", user.getRole());
        
        return (ResponseEntity.ok(result));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(){

        ResponseCookie cookie = ResponseCookie.from("SESSION", "")
            .httpOnly(true)
            .secure(false)
            .path("/")
            .sameSite("Strict")
            .maxAge(0)
            .build();

        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(Map.of("message", "Logout successful"));
    }

}