package com.moqaf.customer.controller.CustomerBooking;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.moqaf.customer.dto.Response.CustomerBookingResponse;
import com.moqaf.customer.dto.Response.CustomerInfo;

import com.moqaf.customer.service.Customer.CustomerBookingService;

import lombok.AllArgsConstructor;
import java.util.List;

@RestController 
@RequestMapping("/api")
@AllArgsConstructor
public class CustomerBookingController {

    private final CustomerBookingService customerService;
    
    @PostMapping("/customer-booking/by-user-ids")
    public ResponseEntity<List<CustomerInfo>> getCustomersByUserIds(
            @RequestBody List<Long> userIds) {

        return ResponseEntity.ok(
            customerService.getCustomersByUserIds(userIds)
        );
    }

    @GetMapping("/customer/bookings")
    public ResponseEntity<?> getCustomerBookings(@CookieValue(value = "SESSION", required = false) String sessionCookie){

        if (sessionCookie == null || sessionCookie.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Not authenticated");
        }

        List<CustomerBookingResponse> bookings =
                customerService.getCustomerBookings(sessionCookie);

        return ResponseEntity.ok(bookings);
    }

    
}
