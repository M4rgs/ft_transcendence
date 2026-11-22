package app.controller.emailVerification;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;


import app.model.emailVerification.EmailVerificationRequests.SendEmailOtpRequest;
import app.model.emailVerification.EmailVerificationRequests.VerifyEmailOtpRequest;


import app.service.emailVerification.EmailVerificationService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import java.util.Map;
import java.util.HashMap;

@RestController 
@RequestMapping("/api/auth/email")
@AllArgsConstructor 
public class EmailVerificationController {

    private final EmailVerificationService emailVerificationService;


    @PostMapping("/send-otp")
    public ResponseEntity<?> sendVerificationCode(@Valid @RequestBody  SendEmailOtpRequest request){
        emailVerificationService.sendVerificationCode(request.getEmail());
        return ResponseEntity.ok("Verification code sent successfully.");
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@Valid @RequestBody VerifyEmailOtpRequest request){

        String verificationToken = emailVerificationService.verifyOtp(request.getEmail(), request.getCode());
        Map<String, Object> response = new HashMap<>();
            response.put("verified", true);
            response.put("verificationToken", verificationToken);
            response.put("message", "Email verified successfully.");
        return ResponseEntity.status(200).body(response);
    }

}
