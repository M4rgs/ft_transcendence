package app.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import app.model.ForgotRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import java.util.Map;

@RestController 
@RequestMapping("/api/auth")
public class ForgotPassword {

    
    @PostMapping("/forgot-pass")
    public ResponseEntity <Map<String, Integer>> sendVerifictionCode(@Valid @RequestBody ForgotRequest request, HttpServletResponse response){

        String email = request.getEmail();

        


        return ResponseEntity.ok(Map.of("status", 200));
    }



}
