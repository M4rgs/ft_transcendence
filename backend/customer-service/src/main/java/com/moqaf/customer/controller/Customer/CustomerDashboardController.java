package com.moqaf.customer.controller.Customer;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// check if the worker is bann and add to the admine page

@RestController
@RequestMapping("/api/customer")
public class CustomerDashboardController {


    @GetMapping("/dashboard")
    public class ResponseEntity<HashMap<String, String>> CustomerDashboard(){
        
    }



}
