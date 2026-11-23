package app.service.emailVerification;

import io.jsonwebtoken.*;
import javax.crypto.SecretKey;
import java.util.Date;

import org.springframework.stereotype.Service;

@Service
public class RegistrationVerificationTokenService {

    private static final SecretKey KEY = Jwts.SIG.HS256.key().build();

    public String createToken(String email) {

        return Jwts.builder()
                .subject(email)
                .claim("purpose", "registration")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 10 * 60 * 1000))
                .signWith(KEY)
                .compact();
    }

    private Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(KEY)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String getEmail(String token) {
        return getClaims(token).getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Claims claims = getClaims(token);

            return "registration".equals(
                    claims.get("purpose", String.class)
            );

        } catch (Exception e) {
            return false;
        }
    }
}