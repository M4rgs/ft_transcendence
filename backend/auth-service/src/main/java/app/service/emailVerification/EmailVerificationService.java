package app.service.emailVerification;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import app.repository.UserRepository;
import app.controller.forgotPassword.ForgotPassword;
import app.repository.emailVerification.EmailVerificationRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import app.controller.forgotPassword.EmailService;
import app.service.emailVerification.EmailVerificationService;

import app.model.emailVerification.entity.EmailVerification;

import java.util.List;


import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor 
public class EmailVerificationService {
    
    private final EmailService emailService;
    private final UserRepository userRepository;
    private final ForgotPassword forgotPassword;
    private final EmailVerificationRepository emailVerificationRepository;
    private final RegistrationVerificationTokenService tokenService;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private static final int MAX_ATTEMPTS = 5;

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public void sendVerificationCode(String email) {
        
        if (userRepository.existsByEmailIgnoreCase(email.trim())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This email is already registered. Please log in instead."
        );
}

        String VerifictionCode = forgotPassword.GenerateCode();

        LocalDateTime createdAt = LocalDateTime.now();
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(5);

        String hashedCode = encoder.encode(VerifictionCode);

        List<EmailVerification> existingVerifications = emailVerificationRepository.findAllByEmailAndUsedFalse(email);

        for (EmailVerification verification : existingVerifications) {
            verification.setUsed(true);
        }

        EmailVerification emailVerification = new EmailVerification();
        emailVerification.setEmail(email);
        emailVerification.setCodeHash(hashedCode);
        emailVerification.setUsed(false);
        emailVerification.setCreatedAt(createdAt);
        emailVerification.setExpiresAt(expiresAt);
        emailVerification.setAttempts(0);
        emailVerificationRepository.save(emailVerification);


        try {
                emailService.sendOtpEmail(email, VerifictionCode);
        } catch (Exception e) {

            emailVerification.setUsed(true);
            emailVerificationRepository.save(emailVerification);

            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to send verification email. Please try again."
            );
        }

    }


    public String verifyOtp(String email, String otp) {
        
        EmailVerification verification = emailVerificationRepository
                .findTopByEmailAndUsedFalseOrderByCreatedAtDesc(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No verification request found."
                ));
        
        if (verification.getExpiresAt().isBefore(LocalDateTime.now())) {

            verification.setUsed(true);
            emailVerificationRepository.save(verification);
            throw new ResponseStatusException(
                HttpStatus.GONE,
                "Verification code has expired. Please request a new one."
            );
        }
        
        if (verification.getAttempts() >= MAX_ATTEMPTS) {
            verification.setUsed(true);
            emailVerificationRepository.save(verification);
            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Maximum verification attempts exceeded. Please request a new code."
            );
        }

        if (!encoder.matches(otp, verification.getCodeHash())) {

            verification.setAttempts(verification.getAttempts() + 1);
            emailVerificationRepository.save(verification);
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid verification code."
            );
        }

        verification.setUsed(true);
        emailVerificationRepository.save(verification);

        return (tokenService.createToken(email));
    }
    
}
