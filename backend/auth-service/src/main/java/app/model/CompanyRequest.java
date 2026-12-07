package app.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class CompanyRequest {
    public static final String PASSWORD_SPECIAL_CHARACTER_PATTERN = ".*[!@#$%^&*()_+\\-=].*";

    @NotBlank(message = "Email is required")
    @Email(message = "Email format is wrong")
    private String email;

    @NotBlank(message = "Password is required")
    @Pattern(regexp = PASSWORD_SPECIAL_CHARACTER_PATTERN, message = "Wrong password format")
    @Size(min = 8, max = 15, message = "Password must be 8-15 chars")
    private String password;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^\\+[0-9]{8,15}$", message = "Phone must start with + and have 8-15 digits")
    private String phone;

    private String companyName;
    private String companyType;
    private String location;
    private String companySize;
    private String confirmpassword;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getCompanyType() { return companyType; }
    public void setCompanyType(String companyType) { this.companyType = companyType; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getCompanySize() { return companySize; }
    public void setCompanySize(String companySize) { this.companySize = companySize; }

    public String getConfirmpassword() { return confirmpassword; }
    public void setConfirmpassword(String confirmpassword) { this.confirmpassword = confirmpassword; }


}
