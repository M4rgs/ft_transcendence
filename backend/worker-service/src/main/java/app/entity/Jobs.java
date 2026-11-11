package app.entity;
import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
public class Jobs{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private long workerId;

    private String jobStatus;

    private Long clientId;

    private LocalDateTime createdAt;

    private LocalDateTime doneAt;

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public long getWorkerId() { 
        return workerId; 
    }

    public void setWorkerId(long workerId) { 
        this.workerId = workerId; 
    }

    public String getJobStatus() {
        return jobStatus;
    }

    public void setJobStatus(String jobStatus) {
        this.jobStatus = jobStatus;
    }

    public Long getClientId() {
        return clientId;
    }

    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }

    public LocalDateTime getDoneAt() { 
        return doneAt;
    }

    public void setDoneAt(LocalDateTime doneAt) { 
        this.doneAt = doneAt; 
    }


}