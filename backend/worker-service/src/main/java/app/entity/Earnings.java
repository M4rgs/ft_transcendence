package app.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Earnings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    private long workerId;
    private double amount;
    private LocalDateTime earnedAt;

    public long getId() { return id; }
    public long getWorkerId() { return workerId; }
    public double getAmount() { return amount; }
    public LocalDateTime getEarnedAt() { return earnedAt; }

    public void setWorkerId(long workerId) { this.workerId = workerId; }
    public void setAmount(double amount) { this.amount = amount; }
    public void setEarnedAt(LocalDateTime earnedAt) { this.earnedAt = earnedAt; }
}