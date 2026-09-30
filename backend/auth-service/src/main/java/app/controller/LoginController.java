package app.controller;

import app.model.LoginRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import jakarta.validation.Valid;
import app.model.User;
import app.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
public class LoginController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    
    
    public  LoginController(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@Valid @RequestBody LoginRequest request){

        // String email = request.getEmail();
        // String password = request.getPassword();

        User user = userRepository.findByEmail(request.getEmail());

        if (user == null){
            return ResponseEntity.status(401).body("Invalid email or password");
        }

        if (!encoder.matches(request.getPassword(), user.getPassword())){
            return ResponseEntity.status(401).body("Invalid email or password");
        }
        

        // System.out.println(email);
        // System.out.println(password);

        System.out.println("LOGIN CONTROLLER WAS CALLED");

        return ResponseEntity.ok("Login successful");
    }    

}