package app.repository;

import app.model.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    PasswordResetToken findByUserId(Long userId);
    PasswordResetToken findTopByUserIdOrderByCreatedAtDesc(Long userId);
} 