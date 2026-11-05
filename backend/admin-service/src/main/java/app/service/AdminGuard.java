package app.service;


import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminGuard {

    private final JwtService jwtService;

    public AdminGuard(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    public void check(String token) {
        if (token == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in");
        }
        if (!jwtService.isValidateJwt(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session");
        }
        if (!"admin".equals(jwtService.getRole(token))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not an admin");
        }
    }
}