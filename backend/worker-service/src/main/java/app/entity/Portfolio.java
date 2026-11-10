package app.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "portfolio")
public class Portfolio {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long workerId;

    @Column(nullable = false)
    private String imagePath;

    private LocalDateTime uploadedAt = LocalDateTime.now();

    public Long getId() { 
        return id; 
    }

    public void setId(Long id) { 
        this.id = id; 
    }
    
    public Long getWorkerId(){
        return workerId;
    }

    public void setWorkerId(Long workerId) { 
        this.workerId = workerId;
    }
    
    public String getImagePath()
    {
        return imagePath;
    }

    public void setImagePath(String imagePath) { 
        this.imagePath = imagePath;
    }
    
    public LocalDateTime getUploadedAt(){
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) { 
        this.uploadedAt = uploadedAt;
    }
}