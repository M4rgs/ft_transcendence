package com.moqaf.customer.controller.CustomerAdmin;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

import com.moqaf.customer.service.CustomerAdmin.CustomerAdminService;
import com.moqaf.customer.dto.Response.CustomerPageResponse;
import com.moqaf.customer.dto.Response.CustomerAdminBatchResponse;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;

import java.util.List;

@RestController
@RequestMapping("/api/customer")
@AllArgsConstructor 
public class CustomerAdminController {
    
    private  final CustomerAdminService customerAdminService;

    @GetMapping("/getCustomers")
    public ResponseEntity<CustomerPageResponse> getCustomers(@RequestParam(defaultValue = "0") @Min(0)int page, @RequestParam(defaultValue = "10") @Min(1) @Max(50) int size){
        
        CustomerPageResponse cs = customerAdminService.getCustomers(page, size);
        return ResponseEntity.ok(cs);
    }
    
    @PostMapping("/by-user-ids")
    public ResponseEntity<CustomerAdminBatchResponse> getCustomersByUserIds(@Valid @RequestBody List<Long> userIds) {
        
        CustomerAdminBatchResponse ab = customerAdminService.getCustomersBatch(userIds);

        return ResponseEntity.ok(ab);
    }
}
