package app.model;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetToken {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long UserId;

    @Column(nullable = false)
    private String codeHash;

    @Column(nullable = false, name = "expires_at")
    private  LocalDateTime expiresAt;
    
    @Column(nullable = false)
    private boolean used;

    @Column(nullable = false , name = "created_at")
    private LocalDateTime createdAt; 

    public  PasswordResetToken() {}

    public PasswordResetToken(Long UserId, String codeHash, boolean used , LocalDateTime expiresAt , LocalDateTime createdAt) {

        this.UserId = UserId;
        this.codeHash = codeHash;
        this.used = used;
        this.expiresAt = expiresAt;
        this.createdAt = createdAt;
    }

    public  Long getId(){
        return id;
    }

    public  Long getEmail(){
        return UserId;
    }

    public  String getcodeHash() {
        return codeHash;
    }

    public  boolean getUsed() {
        return used;
    }

    public  LocalDateTime getExpires_at () {
        return  expiresAt;
    }
    public  LocalDateTime getCreated_at() {
         return createdAt;
    }


    public  void setEmail(Long UserId){
         this.UserId = UserId;
    }

    public  void setcodeHash(String codeHash) {
        this.codeHash = codeHash;
    }

    public  void setExpires_at (LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
    public  void setCreated_at(LocalDateTime createdAt) {
         this.createdAt =  createdAt;
    }
    public void setUsed(boolean used){
        this.used = used;
    }
}
