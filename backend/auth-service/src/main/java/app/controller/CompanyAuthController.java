package app.controller;

import app.model.CompanyRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CompanyAuthController {

    @PostMapping("/api/auth/company/register")
    public ResponseEntity<String> register(@Valid @RequestBody CompanyRequest req) {
        
        return ResponseEntity.ok(
            "Received: email=" + req.getEmail() +
            ", phone=" + req.getPhone() +
            ", password length=" + req.getPassword().length()
        );
    }
}