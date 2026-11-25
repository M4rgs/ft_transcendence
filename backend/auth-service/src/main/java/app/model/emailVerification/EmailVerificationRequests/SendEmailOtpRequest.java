package app.model.emailVerification.EmailVerificationRequests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;


@AllArgsConstructor 
@NoArgsConstructor
@Setter
@Getter 
public class SendEmailOtpRequest {
    
    @NotBlank(message = "Email is required for Verifiction")
    @Email (message = "Invalid email format")
    @Size (max = 250, message = "Email is too long")
    private String email;
}  