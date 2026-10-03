package app.model;


import  jakarta.validation.constraints.Email;
import  jakarta.validation.constraints.Size;
import  jakarta.validation.constraints.NotBlank;

public class ForgotRequest {
    
    @NotBlank(message = "Email is required for Verifiction")
    @Email (message = "Invalid email format")
    @Size (max = 250, message = "Email is too long")
    private String email;

    public String getEmail(){
        return email;
    }

    public void setEmail(String email){
        this.email = email;
    }

}
