package com.moqaf.customer.controller.Customer;

import com.moqaf.customer.dto.Request.InitializeCustomerRequest;
import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.repository.CustomerRepository;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import java.time.LocalDate;




@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
public class CustomerInitializationController {

    private  final CustomerRepository customerRepository;

    
    @PostMapping("/initialize")
    public  ResponseEntity<String> initialize(@RequestBody InitializeCustomerRequest request){

        if (customerRepository.existsById(request.id()))
            return ResponseEntity.ok("Already initialized");
        
        Customer customer = new Customer();

        customer.setCustomerId(request.id());
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setPhoneNumber(request.phonenumber());
        customer.setEmail(request.email());
        customer.setMemberSince(LocalDate.now());
        customer.setPreferredLanguage("English");
        customer.setVerified(true);

        customerRepository.save(customer);

        return ResponseEntity.ok("Customer initialized suss");
    }
}