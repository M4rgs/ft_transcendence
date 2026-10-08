package app.controller.forgotPassword;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import app.repository.ResetLimitsRepository;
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
    public ResponseEntity<Map<String, String>> verification(@Valid @RequestBody VerificationCodeRequest req){

        Map<String, String> result = new HashMap<>();

        User user = userRepository.findByEmail(req.getEmail());

        if (user == null) {
            result.put("message", "The specified email account was not found");
            return ResponseEntity.status(404).body(result);
        }

        PasswordResetToken check = resetTokenRepository.findByUserId(user.getId());

        if (check == null){
            
            result.put("message", "No verification code was found. Please request a new code");
            return ResponseEntity.status(400).body(result);
        }

        if (check.getUsed()){
            
            result.put("message", "This verification code has already been used");
            return ResponseEntity.status(400).body(result);
        }
        else {

            if (LocalDateTime.now().isAfter(check.getExpires_at())){
    
                result.put("message", "This verification code has expired. Please request a new code");
                return ResponseEntity.status(400).body(result);
            }
            else {

                if (!encoder.matches(req.getCode(), check.getcodeHash())){

                    result.put("message", "The verification code is incorrect");
                    return ResponseEntity.status(400).body(result);
                }
            }

        }

        result.put("message", "Verification code verified successfully");
        result.put("stat", "OK");
        return ResponseEntity.status(200).body(result);
    }
    
}
