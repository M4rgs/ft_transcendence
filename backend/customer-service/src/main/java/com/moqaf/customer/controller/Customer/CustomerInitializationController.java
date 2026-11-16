package com.moqaf.customer.controller.Customer;

import com.moqaf.customer.dto.Request.InitializeCustomerRequest;
import com.moqaf.customer.dto.Request.InitializeAddressesRequest;
import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.entity.Customer.CustomerAddresses;
import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.service.JwtService;
import com.moqaf.customer.exception.CustomerAlreadyExistsException;
import com.moqaf.customer.exception.CustomerNotFoundException;
import com.moqaf.customer.exception.AddressLimitExceededException;
import com.moqaf.customer.repository.CustomerAddressesRepository;

import jakarta.validation.Valid;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.servlet.http.HttpServletResponse;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;
import java.time.LocalDate;
import java.util.List;




@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
public class CustomerInitializationController {

    private  final CustomerRepository customerRepository;
    private  final JwtService jwtService;
    private  final CustomerAddressesRepository customerAddressesRepository;

    private static final int MAX_ADDRESSES = 3; 

    
    @PostMapping("/initialize")
    public  ResponseEntity<String> initialize(@Valid  @RequestBody InitializeCustomerRequest request, HttpServletRequest req){

        if (customerRepository.existsById(request.id()))
            throw new  CustomerAlreadyExistsException("Customer is already initialized");
        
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

        Customer customer = customerRepository.findById(id).orElseThrow(() -> new CustomerNotFoundException("Customer was not found"));
        
        long addressCount = customerAddressesRepository.countByCustomer_CustomerId(id);

        if (addressCount > MAX_ADDRESSES)
            throw new AddressLimitExceededException("A customer cannot have more than 3 addresses");


        List<CustomerAddresses> addresses = request.addresses()
            .stream()
            .map(addressRequest -> {
                CustomerAddresses address = new CustomerAddresses();

                address.setCustomer(customer);
                address.setLabel(addressRequest.label());
                address.setCity(addressRequest.city());
                address.setNeighborhood(addressRequest.neighborhood());
                address.setStreet(addressRequest.street());
                address.setDefault(address.isDefault());

                return address;
            }).toList();

            customerAddressesRepository.saveAll(addresses);
            
        return  ResponseEntity.ok("Addresses initialized successfully");
    }
}