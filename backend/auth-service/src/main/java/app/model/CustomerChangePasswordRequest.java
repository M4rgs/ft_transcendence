package app.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerChangePasswordRequest(
    @NotBlank(message = "Enter your current password.")
    String currentPassword,

    @NotBlank(message = "Enter a new password.")
    @Size(min = CustomerRequest.PASSWORD_MIN_LENGTH, max = CustomerRequest.PASSWORD_MAX_LENGTH,
          message = "Use 8 to 15 characters for your new password.")
    @Pattern(regexp = CustomerRequest.PASSWORD_SPECIAL_CHARACTER_PATTERN,
             message = "Include at least one supported special character.")
    String newPassword
) {}
