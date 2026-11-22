package app.repository.emailVerification;



import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import app.model.emailVerification.entity.EmailVerification;
import java.util.Optional;
import java.util.List;

@Repository
public interface EmailVerificationRepository extends JpaRepository<EmailVerification, Long> {
    
    List<EmailVerification> findAllByEmailAndUsedFalse(String email);

    Optional<EmailVerification> findTopByEmailAndUsedFalseOrderByCreatedAtDesc(String email);
}