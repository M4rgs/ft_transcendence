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
import com.moqaf.customer.service.SecurityUtils;
import com.moqaf.customer.entity.Customer.CustomerPreferences;
import com.moqaf.customer.repository.CustomerPreferencesRepository;
import com.moqaf.customer.entity.Customer.CustomerStatus;
import com.moqaf.customer.repository.CustomerStatusRepository;

import jakarta.validation.Valid;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;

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
    private  final CustomerAddressesRepository customerAddressesRepository;
    private final SecurityUtils securityUtils;
    private final CustomerPreferencesRepository customerPreferencesRepository;
    private final CustomerStatusRepository customerStatusRepository;
    private static final int MAX_ADDRESSES = 3; 

    @Transactional
    @PostMapping("/initialize")
    public  ResponseEntity<String> initialize(@Valid  @RequestBody InitializeCustomerRequest request, HttpServletRequest req){

        if (customerRepository.existsById(request.id()))
            throw new  CustomerAlreadyExistsException("Customer is already initialized");

        Customer customer = new Customer();
        CustomerPreferences customerPreferences = new CustomerPreferences();
        CustomerStatus customerStatus = new CustomerStatus();
        customer.setCustomerId(request.id());
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setPhoneNumber(request.phonenumber());
        customer.setEmail(request.email());
        customer.setMemberSince(LocalDate.now());
        customer.setPreferredLanguage("English");
        customer.setVerified(true);
        customer.setProfileCompletion(85);

        customerPreferences.setCustomerId(request.id());
        customerPreferences.setEmailNotifications(true);
        customerPreferences.setBookingReminders(true);
        customerPreferences.setMessageNotifications(true);
        customerPreferences.setPromotionalNotifications(false);
        customerPreferences.setPreferredContactMethod("WhatsApp & in-app messages");

        customerStatus.setId(request.id());
        customerStatus.setTotalBookings(0L);
        customerStatus.setCompletedBookings(0L);
        customerStatus.setCancelledBookings(0L);
        customerStatus.setTotalSpending(0L);
        customerStatus.setFavorites(0L);
        customerStatus.setReviews(0L);
        customerStatus.setStatus("DH");
            
        customerRepository.save(customer);
        customerPreferencesRepository.save(customerPreferences);
        customerStatusRepository.save(customerStatus);
    
        return ResponseEntity.ok("Customer initialized successfully");
    }

    @Transactional
    @PostMapping("/initialize/addresses")
    public ResponseEntity<String> initializeAddresses(@Valid @RequestBody  InitializeAddressesRequest request, HttpServletRequest req, HttpServletResponse response) {


        Long id = securityUtils.extractCustomerId(req);

        if (id == null) {
            return ResponseEntity.status(401).body("Not authenticated");
        }

        Customer customer = customerRepository.findByIdForUpdate(id).orElseThrow(() -> new CustomerNotFoundException("Customer was not found"));
        
        long addressCount = customerAddressesRepository.countByCustomer_CustomerId(id);

        if (addressCount + request.addresses().size() > MAX_ADDRESSES)
            throw new AddressLimitExceededException("A customer cannot have more than 3 addresses");


        long defaults = customerAddressesRepository.findByCustomer_CustomerId(id)
                .stream().filter(CustomerAddresses::isDefault).count();
        defaults += request.addresses().stream()
                .filter(InitializeAddressesRequest.AddressRequest::isDefault).count();
        if (defaults > 1) {
            return ResponseEntity.badRequest().body("Only one address can be the default");
        }

        List<CustomerAddresses> addresses = request.addresses()
            .stream()
            .map(addressRequest -> {
                CustomerAddresses address = new CustomerAddresses();

                address.setCustomer(customer);
                address.setLabel(addressRequest.label());
                address.setCity(addressRequest.city());
                address.setNeighborhood(addressRequest.neighborhood());
                address.setStreet(addressRequest.street());
                address.setDefault(addressRequest.isDefault());

                return address;
            }).toList();

            customerAddressesRepository.saveAll(addresses);
            
        return  ResponseEntity.ok("Addresses initialized successfully");
    }
}