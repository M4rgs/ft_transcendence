package app.model.ForgotPasswordRequests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public class RestPasswordRequest {
    

    @NotBlank(message = "Password is required")
    @Pattern(regexp= ".*[!@#$%^&*()_+\\-=].*", message= "Wrong password format")
    @Size(min = 8, max = 15, message = "Password must be 8-15 chars")
    private String password;

    public String getPassword(){
        return password;
    }

    public void setPassword(String password){
        this.password = password;
    }
}
