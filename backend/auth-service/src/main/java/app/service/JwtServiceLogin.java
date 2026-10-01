package app.service;

import io.jsonwebtoken.*;

import javax.crypto.SecretKey;
import java.util.Date;

public class JwtServiceLogin {

    private  static  final SecretKey KEY = Jwts.SIG.HS256.key().build();
    

    public static String generateToken(String userId, String email, String role){

        return Jwts.builder()
                .subject(userId)
                .claim("email", email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 15 * 60* 1000))
                .signWith(KEY)
                .compact();

    };

    private  static  Claims getClaims(String token){
        return  Jwts.parser().verifyWith(KEY).build().parseSignedClaims(token).getPayload();
    }

    public static String getEmail(String Token){
        return  getClaims(Token).get("email", String.class);
    }

    public static String getEole(String Token){
        return  getClaims(Token).get("role", String.class);
    }

    public  static  boolean ValidateTokne(String token){

        try {
                Jwts.parser().verifyWith(KEY).build().parseSignedClaims(token);

            return  true;
        } catch (Exception e) {
            return false;
        }
    }

}


