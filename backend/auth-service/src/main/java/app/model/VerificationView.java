package app.model;

import java.time.LocalDateTime;

public class VerificationView {

    private Long id;
    private String email;
    private String phone;
    private String role;
    private boolean isVerified;
    private boolean isBanned;
    private LocalDateTime createdAt;

    public VerificationView() {}

    public static VerificationView from(User u) {
        VerificationView v = new VerificationView();
        v.id = u.getId();
        v.email = u.getEmail();
        v.phone = u.getPhone();
        v.role = u.getRole();
        v.isVerified = u.isVerified();
        v.isBanned = u.isBanned();
        v.createdAt = LocalDateTime.now();
        return v;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }
    public boolean isVerified() { return isVerified; }
    public boolean isBanned() { return isBanned; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
