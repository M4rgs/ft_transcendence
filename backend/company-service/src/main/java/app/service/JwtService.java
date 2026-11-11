
    package app.service;

    import io.jsonwebtoken.*;
    import io.jsonwebtoken.security.Keys;
    import org.springframework.beans.factory.annotation.Value;
    import org.springframework.stereotype.Service;

    import jakarta.annotation.PostConstruct;
    import javax.crypto.SecretKey;

    @Service
    public class JwtService {

        @Value("${jwt.secret}")
        private String secret;

        private SecretKey key;

        @PostConstruct
        public void init() {
            this.key = Keys.hmacShaKeyFor(secret.getBytes());
        }

        private Claims getClaims(String token) {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        }

        public String getUserId(String token) {
            return getClaims(token).getSubject();
        }

        public String getRole(String token) {
            return getClaims(token).get("role", String.class);
        }

        public boolean isValidateJwt(String token) {
            try {
                getClaims(token);
                return true;
            } catch (JwtException | IllegalArgumentException e) {
                return false;
            }
        }
    }
