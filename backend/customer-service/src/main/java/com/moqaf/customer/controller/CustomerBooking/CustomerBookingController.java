package com.moqaf.customer.controller.CustomerBooking;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.moqaf.customer.dto.Response.CustomerInfo;

import com.moqaf.customer.service.Customer.CustomerBookingService;
import lombok.AllArgsConstructor;
import java.util.List;

@RestController 
@RequestMapping("/api/customer-booking")
@AllArgsConstructor
public class CustomerBookingController {

    private final CustomerBookingService customerService;
    
    @PostMapping("/by-user-ids")
    public ResponseEntity<List<CustomerInfo>> getCustomersByUserIds(
            @RequestBody List<Long> userIds) {

        return ResponseEntity.ok(
            customerService.getCustomersByUserIds(userIds)
        );
    }
}
