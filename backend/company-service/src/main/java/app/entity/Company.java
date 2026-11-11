
package app.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "companies")
public class Company {

    @Id
    private Long id;

    @Column(nullable = false)
    private String name;

    private String type;

    private String phone;

    private String location;

    private String size;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public Company() {
    }

    public Company(Long id, String name, String type,
                   String phone, String location, String size) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.phone = phone;
        this.location = location;
        this.size = size;
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getType() { return type; }
    public String getPhone() { return phone; }
    public String getLocation() { return location; }
    public String getSize() { return size; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setName(String name) { this.name = name; }
    public void setType(String type) { this.type = type; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setLocation(String location) { this.location = location; }
    public void setSize(String size) { this.size = size; }
}
