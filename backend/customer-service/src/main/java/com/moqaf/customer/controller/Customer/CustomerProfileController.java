package com.moqaf.customer.controller.Customer;

import com.moqaf.customer.service.Customer.CustomerProfileService;
import com.moqaf.customer.dto.Response.CustomerProfileResponse;
import com.moqaf.customer.dto.Request.UpdateCustomerProfileRequest;
import com.moqaf.customer.service.Customer.updateCustomerProfileService;
import com.moqaf.customer.service.SecurityUtils;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController 
@RequestMapping("/api/customer")
@RequiredArgsConstructor 
public class CustomerProfileController {
    
    private final SecurityUtils securityUtils;  
    private final CustomerProfileService customerProfileService;
    private final updateCustomerProfileService updateCustomerProfileService;

    @GetMapping("/profile")
    public ResponseEntity<?> getCustomerProfile(HttpServletRequest request) {
        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401).body("Unauthorized: Customer ID not found in token");
        }

        CustomerProfileResponse profileResponse = customerProfileService.getProfile(customerId);
        return ResponseEntity.ok(profileResponse);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateCustomerProfile(@RequestBody UpdateCustomerProfileRequest requestDto, HttpServletRequest request) {

        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401).body("Unauthorized: Customer ID not found in token");
        }

        CustomerProfileResponse profileResponse = updateCustomerProfileService.updateProfile(customerId, requestDto);
        return ResponseEntity.ok(profileResponse);
    }
}
