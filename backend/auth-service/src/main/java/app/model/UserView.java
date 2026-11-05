package app.model;

import java.time.LocalDateTime;

public class UserView {

    private Long id;
    private String email;
    private String phone;
    private String role;
    private boolean isVerified;
    private boolean isBanned;
    private LocalDateTime createdAt;

    public UserView() {}

    public static UserView from(User u) {
        UserView v = new UserView();
        v.id = u.getId();
        v.email = u.getEmail();
        v.phone = u.getPhone();
        v.role = u.getRole();
        v.isVerified = u.isVerified();
        v.isBanned = u.isBanned();
        v.createdAt = u.getCreatedAt();
        return v;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }
    public boolean isVerified() { return isVerified; }
    public boolean isBanned() { return isBanned; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setId(Long id) { this.id = id; }

    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(String role) { this.role = role; }
    public void setVerified(boolean verified) { this.isVerified = verified; }
    public void setBanned(boolean banned) { this.isBanned = banned; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
