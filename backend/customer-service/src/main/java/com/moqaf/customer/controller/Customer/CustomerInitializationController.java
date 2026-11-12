package com.moqaf.customer.controller.Customer;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;

import java.util.*;


@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
public class CustomerInitializationController {

    
    @PostMapping("/initialize")
    public  ResponseEntity<Map<String, String>> initialize() {

        Map<String, String> res = new HashMap<>();


        return ResponseEntity.ok(res);
    }


}