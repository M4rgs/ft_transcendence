package app.dto;
import java.time.LocalDateTime;

public class UserView {
    private Long id;
    private String email;
    private String phone;
    private String role;
    private boolean isVerified;
    private boolean isBanned;
    private LocalDateTime createdAt; 
    private AdminCustomerView customerDetails;
    private AdminWorkerView workerDetails;
    private AdminCompanyView companyDetails;

    public UserView() {} 

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public  String getPhone() { return  phone; }
    public  void setPhone(String phone) { this.phone = phone; }

    public  String getRole() { return  role; }
    public  void setRole(String role) { this.role = role; }

    public boolean isBanned() { return isBanned; }
    public void setBanned(boolean banned) { this.isBanned = banned; }

    public boolean isVerified() { return isVerified; }
    public void setVerified(boolean verified) { this.isVerified = verified; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public AdminCustomerView getCustomerDetails() { return customerDetails; }
    public void setCustomerDetails(AdminCustomerView customerDetails) {
        this.customerDetails = customerDetails;
    }

    public AdminWorkerView getWorkerDetails() { return workerDetails; }
    public void setWorkerDetails(AdminWorkerView workerDetails) {
        this.workerDetails = workerDetails;
    }

    public AdminCompanyView getCompanyDetails() { return companyDetails; }
    public void setCompanyDetails(AdminCompanyView companyDetails) {
        this.companyDetails = companyDetails;
    }
}
