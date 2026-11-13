package com.moqaf.customer.controller.Customer;

import com.moqaf.customer.dto.Request.InitializeCustomerRequest;
import com.moqaf.customer.dto.Request.InitializeAddressesRequest;
import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.service.JwtService;

import jakarta.validation.Valid;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import java.time.LocalDate;




@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
public class CustomerInitializationController {

    private  final CustomerRepository customerRepository;
    private  final JwtService jwtService;

    
    @PostMapping("/initialize")
    public  ResponseEntity<String> initialize(@RequestBody InitializeCustomerRequest request, HttpServletRequest req){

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

    @PostMapping("/initialize/addresses")
    public ResponseEntity<String> initializeAddresses(@Valid @RequestBody  InitializeAddressesRequest request, HttpServletRequest req, HttpServletResponse response, @CookieValue(value = "SESSION", required = false) String token ) {

        if (token == null  || !jwtService.isValidateJwt(token)){
            return ResponseEntity.status(401).body("Not authenticated");
        }

        Long id = Long.parseLong(jwtService.getUserId(token));

        Customer customer = customerRepository.findById(id).orElse(null);

        if (customer == null){
            return  ResponseEntity.status(401).body( "Customer not found");
        }

        

        // Customer customer = new Customer();

        return  ResponseEntity.ok("");
    }
}