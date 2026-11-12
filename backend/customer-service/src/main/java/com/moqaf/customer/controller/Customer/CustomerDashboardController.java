package com.moqaf.customer.controller.Customer;

// import java.util.HashMap;
import java.util.*;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.http.ResponseEntity;
// check if the worker is bann and add to the admine page

@RestController
@RequestMapping("/api/customer")
public class CustomerDashboardController {


    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, String>> CustomerDashboard(){

        Map<String , String> res = new HashMap<>();

        // logic of the dashpord;


        return  ResponseEntity.ok(res);
    }



}
