package com.moqaf.customer.service.Customer;

import com.moqaf.customer.dto.Response.CustomerInfo;


import com.moqaf.customer.repository.CustomerRepository;

import lombok.AllArgsConstructor;

import org.springframework.stereotype.Service;
import java.util.List;

@Service 
@AllArgsConstructor 
public class CustomerBookingService {
    
    private final CustomerRepository customerRepository;


    public List<CustomerInfo> getCustomersByUserIds(List<Long> userIds) {

        return customerRepository.findAllByCustomerIdIn(userIds)
            .stream()
            .map(customer -> new CustomerInfo(
                customer.getCustomerId(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail(),
                customer.getPhoneNumber()
            ))
            .toList();
    }
}
