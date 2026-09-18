package app.service;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.util.Date;

public class JwtService {

    private static final SecretKey KEY =
            Keys.hmacShaKeyFor(
                    "my-super-secret-key-that-is-at-least-32-bytes".getBytes());

    public static String generateToken(String phone) {

        return Jwts.builder()
                .claim("phone", phone)
                .expiration(new Date(System.currentTimeMillis() + 86400000))
                .issuedAt(new Date())
                .signWith(KEY)
                .compact();
    }

    private static Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(KEY)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public static String getPhone(String token) {
        return getClaims(token).get("phone", String.class);
    }
}