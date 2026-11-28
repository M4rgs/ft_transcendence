package com.moqaf.customer.controller.Customer;


import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.moqaf.customer.service.Customer.CustomerDashboardService;
import com.moqaf.customer.dto.Response.CustomerDashboard.CustomerDashboardResponse;
import com.moqaf.customer.service.JwtService;
import lombok.AllArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;


// check if the worker is bann and add to the admine page


@RestController
@RequestMapping("/api/customer")
@AllArgsConstructor
public class CustomerDashboardController {

    private final CustomerDashboardService customerDashboardService;
    private final JwtService jwtService;

    @GetMapping("/dashboard")
    public ResponseEntity<?> CustomerDashboard(@CookieValue (value = "SESSION", required = false) String sessionCookie) {

        if (sessionCookie == null || sessionCookie.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Not authenticated");
        }
        Long customerId =  Long.parseLong(jwtService.getUserId(sessionCookie));

        CustomerDashboardResponse dashboardService = customerDashboardService.getDashboard(sessionCookie, customerId);

        return  ResponseEntity.ok(dashboardService);
    }



}
