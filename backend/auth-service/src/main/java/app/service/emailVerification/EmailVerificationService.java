package app.service.emailVerification;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;

import app.controller.forgotPassword.EmailService;
import app.controller.forgotPassword.ForgotPassword;
import app.model.User;
import app.model.emailVerification.entity.EmailVerification;
import app.repository.UserRepository;
import app.repository.emailVerification.EmailVerificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class EmailVerificationService {

    private static final int MAX_ATTEMPTS = 5;
    private final EmailService emailService;
    private final UserRepository userRepository;
    private final ForgotPassword forgotPassword;
    private final EmailVerificationRepository emailVerificationRepository;
    private final RegistrationVerificationTokenService tokenService;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public void sendVerificationCode(String email) {
        String address = normalizeEmail(email);
        if (userRepository.existsByEmailIgnoreCase(address)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This email is already registered. Please log in instead.");
        }
        emailVerificationRepository.findAllByEmailAndLoginChallengeIsNullAndUsedFalse(address)
                .forEach(verification -> verification.setUsed(true));
        createAndSendCode(address, null, null);
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public String startLoginChallenge(Long userId, String verifiedPasswordHash) {
        User user = userRepository.findForLoginChallenge(userId)
                .filter(account -> !account.isBanned() && verifiedPasswordHash.equals(account.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in again."));

        emailVerificationRepository.findTopByLoginUserIdOrderByCreatedAtDesc(userId)
                .ifPresent(previous -> {
                    if (previous.getCreatedAt().plusMinutes(1).isAfter(LocalDateTime.now()) && !previous.getUsed()) {
                        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                                "Wait one minute before requesting another sign-in code.");
                    }
                    previous.setUsed(true);
                });

        String challenge = UUID.randomUUID().toString();
        createAndSendCode(normalizeEmail(user.getEmail()), challenge, userId);
        return challenge;
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public String verifyOtp(String email, String otp) {
        String address = normalizeEmail(email);
        EmailVerification verification = emailVerificationRepository
                .findTopByEmailAndLoginChallengeIsNullAndUsedFalseOrderByCreatedAtDesc(address)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "No verification request found."));
        consumeCode(verification, otp);
        return tokenService.createToken(address, verification.getId());
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public User verifyLoginChallenge(String challenge, String otp) {
        EmailVerification verification = emailVerificationRepository.findByLoginChallenge(challenge)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Sign-in verification is invalid. Please sign in again."));
        consumeCode(verification, otp);
        return userRepository.findById(verification.getLoginUserId())
                .filter(user -> !user.isBanned() && normalizeEmail(user.getEmail()).equals(verification.getEmail()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
    }

    private void createAndSendCode(String email, String challenge, Long userId) {
        LocalDateTime now = LocalDateTime.now();
        String code = forgotPassword.GenerateCode();
        EmailVerification verification = new EmailVerification();
        verification.setEmail(email);
        verification.setCodeHash(encoder.encode(code));
        verification.setUsed(false);
        verification.setCreatedAt(now);
        verification.setExpiresAt(now.plusMinutes(5));
        verification.setAttempts(0);
        verification.setLoginChallenge(challenge);
        verification.setLoginUserId(userId);
        emailVerificationRepository.save(verification);

        try {
            emailService.sendOtpEmail(email, code);
        } catch (Exception error) {
            verification.setUsed(true);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Unable to send verification email. Please try again.");
        }
    }

    private void consumeCode(EmailVerification verification, String otp) {
        if (verification.getUsed() || !verification.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE,
                    "Verification code has expired or was already used. Request a new code.");
        }
        if (verification.getAttempts() >= MAX_ATTEMPTS) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Maximum verification attempts exceeded. Request a new code.");
        }
        if (!encoder.matches(otp, verification.getCodeHash())) {
            verification.setAttempts(verification.getAttempts() + 1);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification code.");
        }
        verification.setUsed(true);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
