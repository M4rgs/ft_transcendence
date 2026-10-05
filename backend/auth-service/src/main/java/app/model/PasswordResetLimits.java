package app.model;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table (name = "password_reset_rate_limits")
public class PasswordResetLimits {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long UserId;

    @Column (nullable = false, name = "request_count")
    private  int requestCount;

    @Column (nullable = false, name = "window_started_at")
    private LocalDateTime windowStartedAt;

    @Column (nullable = false, name = "blocked_until")
    private LocalDateTime blockedUntil;

    public PasswordResetLimits() {}

    public Long getId(){
        return id;
    }

    public Long getUserId(){
        return UserId;
    }

    public int getRequestCount(){
        return requestCount;
    }

    public LocalDateTime getWindowStartedAt(){
        return windowStartedAt;
    }

    public LocalDateTime getBlockedUntil(){
        return blockedUntil;
    }

    public void  setUserId(long UserId){
        this.UserId = UserId;
    }

    public void setWindowStartedAt(LocalDateTime windowStartedAt){

        this.windowStartedAt = windowStartedAt;
    }

    public void setRequestCount(int num) {

        this.requestCount = getRequestCount() + num; 
    }

    public  void setblockedUntil(LocalDateTime blockedUntil){
        this.blockedUntil = blockedUntil;
    }

}
