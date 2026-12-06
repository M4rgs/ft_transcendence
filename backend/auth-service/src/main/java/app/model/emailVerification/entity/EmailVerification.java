package app.model.emailVerification.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity 
@Table(name = "email_verification")
@Setter 
@Getter 
@AllArgsConstructor 
@NoArgsConstructor 
public class EmailVerification {
    
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;

    private String codeHash;

    private Boolean used;

    private LocalDateTime expiresAt;

    private LocalDateTime createdAt;

    private Integer attempts;

    @Column(unique = true)
    private String loginChallenge;

    private Long loginUserId;
    private LocalDateTime registrationConsumedAt;
}
