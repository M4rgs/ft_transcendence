package app.controller;

import org.springframework.web.bind.annotation.RestController;
import app.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.RequestBody;
import app.model.WorkerRequest;
import org.springframework.http.ResponseEntity;
import app.model.User;

import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.MethodArgumentNotValidException;

@RestController
public class WorkerAuthController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public WorkerAuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/api/auth/worker/register")
    public ResponseEntity <String> register(@Valid @RequestBody WorkerRequest req) {

        if (!req.getPassword().equals(req.getConfirmPassword()))
            return ResponseEntity.status(400).body("Password do not match.");
        if (userRepository.findByPhone(req.getPhone()) != null)
            return ResponseEntity.status(409).body("Phone already exists.");
        if (userRepository.findByEmail(req.getEmail()) != null)
            return ResponseEntity.status(409).body("Email already exists.");
            
        User user = new User (
            req.getPhone(),
            req.getEmail(),
            "worker",
            encoder.encode(req.getPassword())
        );

        userRepository.save(user);
        return ResponseEntity.ok("Registration completed!");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidation(MethodArgumentNotValidException e) {
        return ResponseEntity.badRequest()
            .body(e.getBindingResult().getFieldError().getDefaultMessage());
    }
}