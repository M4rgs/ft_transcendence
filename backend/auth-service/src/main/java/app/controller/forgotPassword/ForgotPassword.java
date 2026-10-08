package app.controller.forgotPassword;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import app.model.ForgotRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import app.repository.UserRepository;
import app.repository.ResetLimitsRepository;
import app.repository.ResetTokenRepository;

import app.model.User;
import app.model.PasswordResetToken;
import app.model.PasswordResetLimits;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;


import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController 
@RequestMapping("/api/auth")
public class ForgotPassword {

    private final UserRepository userRepository;

    private  final ResetTokenRepository resetTokenRepository;
    private  final ResetLimitsRepository resetLimitsRepository;

    private final EmailService emailService;

    
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public  ForgotPassword(
            UserRepository userRepository,
            ResetTokenRepository resetTokenRepository,
            ResetLimitsRepository resetLimitsRepository,
            EmailService emailService){
        this.userRepository = userRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.resetLimitsRepository = resetLimitsRepository;
        this.emailService = emailService;
    }
    
    @PostMapping("/forgot-pass")
    public ResponseEntity <Map<String, String>> sendVerifictionCode(@Valid @RequestBody ForgotRequest request, HttpServletResponse response){
        
        Map<String, String> result = new HashMap<>();

        String email = request.getEmail();

        User user = userRepository.findByEmail(email);
        
        if (user == null){
            result.put("message", "The specified email account was not found");
            return ResponseEntity.status(404).body(result);
        }

        PasswordResetLimits restLimits = resetLimitsRepository.findByUserId(user.getId());

        if (restLimits == null){
            
            restLimits = new PasswordResetLimits();
            restLimits.setUserId(user.getId());
            restLimits.setRequestCount(1);
            restLimits.setWindowStartedAt(LocalDateTime.now());
            restLimits.setblockedUntil(null);
            resetLimitsRepository.save(restLimits);

        } else {

            if (restLimits.getBlockedUntil() != null){

                if (LocalDateTime.now().isBefore(restLimits.getBlockedUntil())){

                    result.put("message", "Too many requests. Try again later.");
                    return  ResponseEntity.status(429).body(result);

                }

                restLimits.setRequestCount(1);
                restLimits.setWindowStartedAt(LocalDateTime.now());
                restLimits.setblockedUntil(null);

            }else {

                if (restLimits.getRequestCount() >= 3){

                    restLimits.setblockedUntil(LocalDateTime.now().plusHours(24));
                    resetLimitsRepository.save(restLimits);
                    result.put("message", "Too many requests. Try again in 24 hours");
                    return  ResponseEntity.status(429).body(result);
                    
                }
                restLimits.setRequestCount(restLimits.getRequestCount() + 1);
            }
        }
        
        String VerifictionCode = GenerateCode();

        LocalDateTime createdAt = LocalDateTime.now();
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(6);

        PasswordResetToken  passwordResetToken = new PasswordResetToken(
            user.getId(),
            encoder.encode(VerifictionCode),
            false,
            expiresAt,
            createdAt
        );
        
        resetTokenRepository.save(passwordResetToken);
        resetLimitsRepository.save(restLimits);
        

        
        try {
            emailService.sendVerifictionEmail(email, VerifictionCode);
            result.put("message", "Your verification code has been sent");
            
        } catch (Exception e) {
            result.put("message", "The verification code process is currently not working");
        }

        return ResponseEntity.ok(result); // man ba3d wa nbadlha a khay zrynon 
    }

    public String GenerateCode() {

        StringBuilder code = new StringBuilder();

        SecureRandom random = new SecureRandom();

        while (code.length() < 6) {
            
            int digit = random.nextInt(10);

            if (code.indexOf(String.valueOf(digit)) == -1)
                    code.append(digit);
        }
        return  code.toString();
    }
}