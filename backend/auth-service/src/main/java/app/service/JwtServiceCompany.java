package app.service;

import io.jsonwebtoken.*;
import javax.crypto.SecretKey;
import java.util.Date;

public class JwtServiceCompany {


    private  static  final SecretKey KEY = Jwts.SIG.HS256.key().build();
     
    
    public static String generateToken(long userId, String email, String role){

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("email", email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 15 * 60 * 1000))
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

    public static String getEmail(String token) {
        return getClaims(token).get("email", String.class);
    }

    public static boolean isValidateJwt(String token) {
        try {
            getClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
}
}