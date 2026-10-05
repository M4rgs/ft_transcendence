package app.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class WorkerRequest {

    @NotBlank(message = "First name is missing")
    @Pattern(regexp = "^[a-zA-Z]+(?:[ '-][a-zA-Z]+)*$", message = "Wrong firstname format")
    private String firstname;

    @NotBlank(message = "Last name is missing")
    @Pattern(regexp = "^[a-zA-Z]+(?:[ '-][a-zA-Z]+)*$", message = "Wrong lastname format")
    private String lastname;

    @NotBlank(message = "Phone number is missing")
    @Pattern(regexp = "^\\+[0-9]{8,15}$", message = "phone number must beginning with + followed by 8–15 digits")
    private String phone;

    @NotBlank(message = "Email is missing")
    @Email(message = "Wrong email format")
    private String email;

    @NotBlank(message = "Password is missing")
    @Pattern(regexp = ".*[!@#$%^&*()_+\\-=].*", message = "Wrong password format")
    @Size(min = 8, max = 15, message = "Password must be 8-15 chars")
    private String password;

    @NotBlank(message = "Confirm Password is missing")
    private String confirmPassword;

    @NotBlank(message = "Profession is missing")
    private String profession;

    @NotBlank(message = "Location is missing")
    private String location;

    public void setFirstname(String firstname) {this.firstname = firstname;}
    public void setLastname(String lastname) {this.lastname = lastname;}
    public void setPhone(String phone) {this.phone = phone;}
    public void setEmail(String email) {this.email = email;}
    public void setPassword(String password) {this.password = password;}
    public void setConfirmPassword(String confirmPassword) {this.confirmPassword = confirmPassword;}
    public void setProfession(String profession) {this.profession = profession;}
    public void setLocation(String location) {this.location = location;}

    public String getFirstname() {return firstname;}
    public String getLastname() {return lastname;}
    public String getPhone() {return phone;}
    public String getEmail() {return email;}
    public String getPassword() {return password;}
    public String getConfirmPassword() {return confirmPassword;}
    public String getProfession() {return profession;}
    public String getLocation() {return location;}
}