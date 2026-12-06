package app.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;


public class CustomerRequest {

    @NotBlank(message = "First name missing")
    @Pattern(regexp = "^[a-zA-ZÀ-ÿ '-]+$", message= "Wrong firstname format")
    private String firstname;

    @NotBlank(message = "Last name missing")
    @Pattern(regexp = "^[a-zA-ZÀ-ÿ '-]+$", message= "Wrong lastname format")
    private String lastname;

    @NotBlank(message = "Phone number missing")
    @Pattern(regexp = "^\\+[0-9]{8,15}$", message = "Wrong password format")
    private String phonenumber;

    @NotBlank(message = "Email is missing")
    @Email(message= "Wrong email format")
    private String email;

    static final int PASSWORD_MIN_LENGTH = 8;
    static final int PASSWORD_MAX_LENGTH = 15;
    static final String PASSWORD_SPECIAL_CHARACTER_PATTERN = ".*[!@#$%^&*()_+\\-/=].*";

    @NotBlank(message= "Password is missing")
    @Pattern(regexp = PASSWORD_SPECIAL_CHARACTER_PATTERN, message = "Wrong password format")
    @Size(min = PASSWORD_MIN_LENGTH, max = PASSWORD_MAX_LENGTH, message = "Password must be 8-15 chars")
    private String password;

    @NotBlank(message ="Confirm password is missing")
    private String confirmpassword;

    
    private String role;

    public String getFirstname() {
        return firstname;
    }

    public void setFirstname(String firstname) {
        this.firstname = firstname;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }
    
    public String getLastname() {
        return lastname;
    }

    public void setLastname(String lastname) {
        this.lastname = lastname;
    }

    public String getPhonenumber() {
        return phonenumber;
    }

    public void setPhonenumber(String phonenumber) {
        this.phonenumber = phonenumber;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getConfirmpassword() {
        return confirmpassword;
    }

    public void setConfirmpassword(String confirmpassword) {
        this.confirmpassword = confirmpassword;
    }
}