package app.controller;

import app.model.LoginRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import app.model.User;
import app.repository.UserRepository;

import app.service.JwtServiceLogin;

@RestController
@RequestMapping("/api/auth")
public class LoginController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    
    
    public  LoginController(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response){


        User user = userRepository.findByEmail(request.getEmail());

        if (user == null){
            return ResponseEntity.status(401).body("Invalid email or password");
        }

        if (!encoder.matches(request.getPassword(), user.getPassword())){
            return ResponseEntity.status(401).body("Invalid email or password");
        }
        
        String token = JwtServiceLogin.generateToken(user.getId().toString(), user.getEmail(), user.getRole());

        ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                        .httpOnly(true)
                        .secure(false)
                        .path("/")
                        .sameSite("Strict")
                        .maxAge(60 * 60 * 24)
                        .build();
        
        response.addHeader("Set-Cookie", cookie.toString());

        return ResponseEntity.ok("Login successful");
    }    

}