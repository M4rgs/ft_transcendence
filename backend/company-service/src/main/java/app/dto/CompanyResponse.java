
package app.dto;

import app.entity.Company;
import java.time.LocalDateTime;

public records CompanyResponse() {

    private Long id;
    private Long authUserId;
    private String name;
    private String phone;
    private String address;
    private LocalDateTime createdAt;

    public CompanyResponse(Company company) {
        this.id = company.getId();
        this.authUserId = company.getAuthUserId();
        this.name = company.getName();
        this.phone = company.getPhone();
        this.address = company.getAddress();
        this.createdAt = company.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getAuthUserId() {
        return authUserId;
    }

    public String getName() {
        return name;
    }

    public String getPhone() {
        return phone;
    }

    public String getAddress() {
        return address;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
