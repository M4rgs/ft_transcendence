package app.service;


import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

@Service
public class AdminGuard {

    private final JwtService jwtService;

    public AdminGuard(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    public ResponseEntity<String> check(String token) {
        if (token == null) {
            return ResponseEntity.status(401).body("Not logged in");
        }
        if (!jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(401).body("Invalid session");
        }
        if (!"admin".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(403).body("Not an admin");
        }
        return null;
    }
}