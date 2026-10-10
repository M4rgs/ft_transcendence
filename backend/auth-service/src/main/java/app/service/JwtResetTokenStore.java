package app.service;

import io.jsonwebtoken.*;

import javax.crypto.SecretKey;
import java.util.Date;
import org.springframework.stereotype.Service;

@Service
public class JwtResetTokenStore {

    private  static  final SecretKey KEY = Jwts.SIG.HS256.key().build();
    

    public  String generateToken(String userId){

        return Jwts.builder()
                .subject(userId)
                .claim("purpose", "password_reset")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 15 * 60* 1000))
                .signWith(KEY)
                .compact();

    }

    private  Claims getClaims(String token){
        return  Jwts.parser().verifyWith(KEY).build().parseSignedClaims(token).getPayload();
    }

    public  String getUserId(String token) {
        return getClaims(token).getSubject();
    }

    public boolean ValidateTokne(String token){

        try {
            
            Claims claims =  getClaims(token);    
            
            return ("password_reset".equals(
                claims.get("purpose", String.class)));
        } catch (Exception e) {
            return false;
        }
    }

}


