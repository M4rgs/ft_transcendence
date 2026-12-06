package app.service.emailVerification;

import java.time.LocalDateTime;
import java.util.Date;

import javax.crypto.SecretKey;

import app.repository.emailVerification.EmailVerificationRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class RegistrationVerificationTokenService {

    private static final SecretKey KEY = Jwts.SIG.HS256.key().build();
    private final EmailVerificationRepository verifications;

    public String createToken(String email, Long verificationId) {
        return Jwts.builder()
                .id(verificationId.toString())
                .subject(email)
                .claim("purpose", "registration")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 10 * 60 * 1000))
                .signWith(KEY)
                .compact();
    }

    @Transactional
    public void consume(String token, String email) {
        if (token == null || token.isBlank()) {
            throw invalidToken();
        }

        Claims claims;
        Long verificationId;
        try {
            claims = Jwts.parser().verifyWith(KEY).require("purpose", "registration")
                    .build().parseSignedClaims(token).getPayload();
            verificationId = Long.valueOf(claims.getId());
        } catch (JwtException | IllegalArgumentException error) {
            throw invalidToken();
        }

        String verifiedEmail = claims.getSubject();
        if (verifiedEmail == null || email == null || !verifiedEmail.equalsIgnoreCase(email.trim())
                || verifications.consumeRegistration(verificationId, verifiedEmail, LocalDateTime.now()) != 1) {
            throw invalidToken();
        }
    }

    private ResponseStatusException invalidToken() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Verify your email again before registering. The verification is missing, expired, or already used.");
    }
}
