package app.controller;

import app.model.CompanyRequest;
import app.model.User;
import app.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
public class CompanyAuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public CompanyAuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/api/auth/company/register")
    public ResponseEntity<String> register(@Valid @RequestBody CompanyRequest req) {
        
        if (!req.getPassword().equals(req.getConfirmpassword()))
            return ResponseEntity.status(400).body("Passwords do not match");
        if (userRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already registered");
        if (userRepository.findByPhone(req.getPhone()) != null)
            return ResponseEntity.status(409).body("Phone already registered");


        User user = new User(
            req.getPhone(),
            req.getEmail(),
            "company",
            encoder.encode(req.getPassword())
        );
        userRepository.save(user);

        return ResponseEntity.ok("Company account created. User ID: " + user.getId());
    }
}