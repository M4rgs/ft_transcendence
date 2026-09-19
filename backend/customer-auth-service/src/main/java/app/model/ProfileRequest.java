package app.model;

public class ProfileRequest {

    private Long userId;
    private String phone;
    private String firstName;
    private String lastName;

    public ProfileRequest() {}

    public ProfileRequest(String phone, Long userId, String firstName, String lastName) {
        this.phone = phone;
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }
}