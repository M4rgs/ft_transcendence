package app.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;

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

    @Pattern(regexp = ".*[!@#$%^&*()_+\\-/=].*", message = "Wrong password format")
    @Size(min = 8, max = 15, message = "Password must be 8-15 chars")
    private String password;

    private String confirmPassword;

    private String googleId;

    @NotBlank(message = "Profession is missing")
    private String profession;

    @NotBlank(message = "Location is missing")
    private String location;

    private String sig;

    @NotNull
    @DecimalMin("-90.0")
    @DecimalMax("90.0")
    private double latitude;

    @NotNull
    @DecimalMin("-180.0")
    @DecimalMax("180.0")
    private double longitude;

    @NotBlank(message= "Skills must not be blank")
    @Size(min = 3, max = 15, message = "Skills must be valid")
    private String primarySkills;

    @NotNull
    @DecimalMin("1.0")
    @DecimalMax("600.0")
    private double maximumRate;

     
    @NotNull
    @DecimalMin("1.0")
    @DecimalMax("600.0")
    private double minimumRate;

    @NotNull
    @DecimalMin("1")
    @DecimalMax("30")
    private int experience;

    @NotBlank(message = "Certificate path is missing")
    private String certificate;

    @NotBlank(message = "National ID number is missing")
    private String nationalId;

    public void setFirstname(String firstname) {this.firstname = firstname;}
    public void setLastname(String lastname) {this.lastname = lastname;}
    public void setPhone(String phone) {this.phone = phone;}
    public void setEmail(String email) {this.email = email;}
    public void setPassword(String password) {this.password = password;}
    public void setConfirmPassword(String confirmPassword) {this.confirmPassword = confirmPassword;}
    public void setSig(String sig) {this.sig = sig;}
    public void setProfession(String profession) {this.profession = profession;}
    public void setLocation(String location) {this.location = location;}
    public void setPrimarySkills(String primarySkills) {this.primarySkills = primarySkills;}
    public void setLatitude(double latitude) {this.latitude = latitude;}
    public void setLongitude(double longitude) {this.longitude = longitude;}
    public void setMaximumRate(double maximumRate) {this.maximumRate = maximumRate;}
    public void setMinimumRate(double minimumRate) {this.minimumRate = minimumRate;}
    public void setExperience(int experience) {this.experience = experience;}
    public void setGoogleId(String googleId) {this.googleId = googleId;}
    public void setCertificate(String certificate) {this.certificate = certificate;}
    public void setNationalId(String nationalId) {this.nationalId = nationalId;}

    public String getGoogleId() {return googleId;}
    public String getCertificate() {return certificate;}
    public String getNationalId() {return nationalId;}
    public String getFirstname() {return firstname;}
    public String getLastname() {return lastname;}
    public String getPhone() {return phone;}
    public String getEmail() {return email;}
    public String getPassword() {return password;}
    public String getConfirmPassword() {return confirmPassword;}
    public String getSig() {return sig;}
    public String getProfession() {return profession;}
    public String getLocation() {return location;}
    public String getPrimarySkills() {return primarySkills;}
    public double getLatitude() {return latitude;}
    public double getLongitude() {return longitude;}
    public double getMaximumRate() {return maximumRate;}
    public double getMinimumRate() {return minimumRate;}
    public int getExperience() {return experience;}
}