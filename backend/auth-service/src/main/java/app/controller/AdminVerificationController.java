package app.controller;

import app.model.User;
import app.model.VerificationUpdateRequest;
import app.model.VerificationView;
import app.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class AdminVerificationController {

    private final UserRepository userRepository;

    public AdminVerificationController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/api/auth/verifications/pending")
    public List<VerificationView> getPendingVerifications() {
        List<User> users = userRepository.findByRoleAndIsVerifiedFalse("worker");
        return users.stream().map(VerificationView::from).toList();
    }

    @PatchMapping("/api/auth/users/{id}/verification")
    public ResponseEntity<String> updateVerification(
            @PathVariable Long id,
            @RequestBody VerificationUpdateRequest req) {

        User user = userRepository.findById(id).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body("User not found");

        if (!"worker".equals(user.getRole()))
            return ResponseEntity.badRequest().body("Only workers can be verified");

        if ("approved".equalsIgnoreCase(req.getStatus())) {
            user.setVerified(true);
            userRepository.save(user);
            return ResponseEntity.ok("Worker " + user.getEmail() + " approved");
        } else if ("rejected".equalsIgnoreCase(req.getStatus())) {
            return ResponseEntity.ok("Worker " + user.getEmail() + " rejected. Reason: " + req.getReason());
        }

        return ResponseEntity.badRequest().body("Invalid status. Use 'approved' or 'rejected'");
    }
}
