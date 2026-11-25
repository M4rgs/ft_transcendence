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
public class VerifyEmailOtpRequest {
    
    @NotBlank(message = "Email is required for Verification")
    @Email (message = "Invalid email format")
    @Size (max = 250, message = "Email is too long")
    private String email;

    @NotBlank (message = "code is required for Verification")
    @Size (message = "Code is too long")
    private String code;

}  
