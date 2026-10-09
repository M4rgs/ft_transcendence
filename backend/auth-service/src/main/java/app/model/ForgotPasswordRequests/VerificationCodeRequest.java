package app.model.ForgotPasswordRequests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VerificationCodeRequest {
    
    @NotBlank(message = "Email is required for Verification")
    @Email (message = "Invalid email format")
    @Size (max = 250, message = "Email is too long")
    private String email;

    @NotBlank (message = "code is required for Verification")
    @Size (message = "Code is too long")
    private String code;

    public String getEmail(){
        return email;
    }

    public void setEmail(String email){
        this.email = email;
    }

    public String getCode(){
        return code;
    }

    public void setCode(String code){
        this.code = code;
    }
}
