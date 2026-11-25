package app.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Validated
@ConfigurationProperties(prefix = "admin.bootstrap")
public class AdminBootstrapProperties {

    @NotBlank
    @Email
    private final String email;

    @NotBlank
    private final String phone;

    @NotBlank
    @Size(min = 12, max = 128)
    private final String password;

    public AdminBootstrapProperties(
        String email,
        String phone,
        String password
    ) {
        this.email = email;
        this.phone = phone;
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getPassword() {
        return password;
    }
}