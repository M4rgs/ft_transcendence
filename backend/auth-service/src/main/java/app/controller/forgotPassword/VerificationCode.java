package app.controller.forgotPassword;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseCookie;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import app.repository.UserRepository;
import app.repository.ResetTokenRepository;
import app.model.PasswordResetToken;
import app.model.User;
import app.model.ForgotPasswordRequests.VerificationCodeRequest;
import app.model.ForgotPasswordRequests.RestPasswordRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import app.service.JwtResetTokenStore;

import java.time.LocalDateTime;
import  java.util.*;

@RestController 
@RequestMapping ("/api/auth")
public class VerificationCode {

    private  final ResetTokenRepository resetTokenRepository;
    private final UserRepository userRepository;

    private final JwtResetTokenStore jwtResetTokenStore;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public VerificationCode (UserRepository userRepository, ResetTokenRepository resetTokenRepository, JwtResetTokenStore jwtResetTokenStore) {
        this.userRepository = userRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.jwtResetTokenStore = jwtResetTokenStore;
    }
    
    @PostMapping("/forgot-pass/verification")
    public ResponseEntity<Map<String, Object>> verification(@Valid @RequestBody VerificationCodeRequest req, HttpServletResponse response){

        Map<String, Object> result = new HashMap<>();

        User user = userRepository.findByEmail(req.getEmail());

        if (user == null) {
            result.put("message", "The specified email account was not found");
            result.put("verified", false);
            return ResponseEntity.status(404).body(result);
        }

        PasswordResetToken check = resetTokenRepository.findTopByUserIdOrderByCreatedAtDesc(user.getId());

        if (check == null){

            result.put("message", "No verification code was found. Please request a new code");
            result.put("verified", false);
            return ResponseEntity.status(400).body(result);

        }

        if (check.getUsed()){
            
            result.put("message", "This verification code has already been used");
            result.put("verified", false);
            return ResponseEntity.status(400).body(result);

        }
        else {

            if (LocalDateTime.now().isAfter(check.getExpires_at())){
    
                result.put("message", "This verification code has expired. Please request a new code");
                result.put("verified", false);
                return ResponseEntity.status(400).body(result);
            }
            else {

                if (!encoder.matches(req.getCode(), check.getcodeHash())){

                    result.put("message", "The verification code is incorrect");
                    result.put("verified", false);
                    return ResponseEntity.status(400).body(result);
                }
            }

        }
        check.setUsed(true);
        resetTokenRepository.save(check);

        String token = jwtResetTokenStore.generateToken(user.getId().toString());

        ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                                .httpOnly(true)
                                .secure(false)
                                .path("/")
                                .sameSite("Strict")
                                .maxAge(60 * 15)
                                .build();
        
        response.addHeader("Set-Cookie", cookie.toString());
        result.put("message", "Verification code verified successfully");
        result.put("verified", true);
        result.put("resetToken", token);
        return ResponseEntity.status(200).body(result);
    }

    @PostMapping("/forgot-pass/reset-passwrod")
    public ResponseEntity<Map<String, Object>> RestPassword(@Valid @RequestBody RestPasswordRequest req, HttpServletRequest request){

        Map<String, Object> result = new HashMap<>();
        Cookie[] cookies = request.getCookies();

        if (cookies != null){
            for (Cookie cookie : cookies){

                if ("SESSION".equals(cookie.getName()) && jwtResetTokenStore.ValidateTokne(cookie.getValue())){
                    
                    String userId = jwtResetTokenStore.getUserId(cookie.getValue());

                    Optional<User> Optionaluser = userRepository.findById(Long.valueOf(userId));

                    if (Optionaluser.isEmpty()){
                        result.put("message", "Unable to reset password. The user account was not found.");
                        result.put("success", false);
                        return ResponseEntity.status(404).body(result);
                    }

                    User user = Optionaluser.get();

                    user.setPassword(encoder.encode(req.getPassword()));

                    userRepository.save(user);

                    result.put("message", "Your password has been reset successfully.");
                    result.put("success", true);
                    return ResponseEntity.ok(result);
                }
            }
        }

        result.put("message",
        "Your password reset session is invalid or has expired. "
        + "Please verify your email again to reset your password.");

        return ResponseEntity.status(401).body(result);
    }
    
}
