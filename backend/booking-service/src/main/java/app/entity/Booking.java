package app.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long workerId;
    private Long customerId;

    private LocalDateTime scheduledAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private String service;
    private String urgency;
    private String selectedService;
    private String description;
    private String addressType;
    private String location;

    private Double price;
    private String currency;

    private String status;

    @ElementCollection
    @CollectionTable(name = "booking_photos", joinColumns = @JoinColumn(name = "booking_id"))
    @Column(name = "photo")
    private List<String> photos = new ArrayList<>();

    public Booking() {}

    public void setId(Long id) {
        this.id = id;
    }

    public Long getId() {
        return id;
    }

    public Long getWorkerId() {
        return workerId;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public LocalDateTime getScheduledAt() {
        return scheduledAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public String getService() {
        return service;
    }

    public String getUrgency() {
        return urgency;
    }

    public String getSelectedService() {
        return selectedService;
    }

    public String getDescription() {
        return description;
    }

    public String getAddressType() {
        return addressType;
    }

    public String getLocation() {
        return location;
    }

    public Double getPrice() {
        return price;
    }

    public String getCurrency() {
        return currency;
    }

    public String getStatus() {
        return status;
    }

    public List<String> getPhotos() {
        return photos;
    }

    public void setWorkerId(Long workerId) {
        this.workerId = workerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public void setScheduledAt(LocalDateTime scheduledAt) {
        this.scheduledAt = scheduledAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public void setService(String service) {
        this.service = service;
    }

    public void setUrgency(String urgency) {
        this.urgency = urgency;
    }

    public void setSelectedService(String selectedService) {
        this.selectedService = selectedService;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setAddressType(String addressType) {
        this.addressType = addressType;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setPhotos(List<String> photos) {
        this.photos = photos;
    }

}