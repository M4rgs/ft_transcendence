package app.repository.emailVerification;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import app.model.emailVerification.entity.EmailVerification;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmailVerificationRepository extends JpaRepository<EmailVerification, Long> {

    List<EmailVerification> findAllByEmailAndLoginChallengeIsNullAndUsedFalse(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<EmailVerification> findTopByEmailAndLoginChallengeIsNullAndUsedFalseOrderByCreatedAtDesc(String email);

    Optional<EmailVerification> findTopByLoginUserIdOrderByCreatedAtDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<EmailVerification> findByLoginChallenge(String challenge);

    @Modifying
    @Query("""
        UPDATE EmailVerification v SET v.registrationConsumedAt = :now
        WHERE v.id = :id AND v.email = :email AND v.used = true
          AND v.loginChallenge IS NULL AND v.registrationConsumedAt IS NULL
        """)
    int consumeRegistration(@Param("id") Long id, @Param("email") String email, @Param("now") LocalDateTime now);
}
