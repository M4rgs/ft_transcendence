package app.repository;

import app.model.PasswordResetLimits;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResetLimitsRepository extends JpaRepository<PasswordResetLimits, Long> {

    PasswordResetLimits findByUserId(Long userId);    
}
