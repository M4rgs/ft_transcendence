package app.controller.forgotPassword;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


import app.repository.UserRepository;
import app.repository.ResetTokenRepository;

import app.model.PasswordResetToken;
import app.model.User;
import app.model.ForgotPasswordRequest.VerificationCodeRequest;

import jakarta.validation.Valid;

import java.time.LocalDateTime;
import  java.util.*;

@RestController 
@RequestMapping ("/api/auth")
public class VerificationCode {

    private  final ResetTokenRepository resetTokenRepository;
    private final UserRepository userRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public VerificationCode (UserRepository userRepository, ResetTokenRepository resetTokenRepository) {
        this.userRepository = userRepository;
        this.resetTokenRepository = resetTokenRepository;
    }
    
    @PostMapping("/forgot-pass/verification")
    public ResponseEntity<Map<String, Object>> verification(@Valid @RequestBody VerificationCodeRequest req){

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

        result.put("message", "Verification code verified successfully");
        result.put("verified", true);
        return ResponseEntity.status(200).body(result);
    }
    
}
