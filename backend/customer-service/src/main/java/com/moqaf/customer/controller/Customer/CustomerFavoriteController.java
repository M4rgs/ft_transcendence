
package com.moqaf.customer.controller.Customer;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.moqaf.customer.service.SecurityUtils;
import com.moqaf.customer.service.Customer.CustomerFavoriteService;

@RestController
@RequestMapping("/api/customer/favorites")
@RequiredArgsConstructor
public class CustomerFavoriteController {

    private final SecurityUtils securityUtils;
    private final CustomerFavoriteService customerFavoriteService;

    @PostMapping("/{workerId}")
    public ResponseEntity<?> addFavorite(
            @PathVariable Long workerId,
            HttpServletRequest request) {

        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401)
                .body("Unauthorized: Customer ID not found in token");
        }

        customerFavoriteService.addFavorite(customerId, workerId);

        return ResponseEntity.ok("Worker added to favorites successfully.");
    }

    @DeleteMapping("/{workerId}")
    public ResponseEntity<?> removeFavorite(
            @PathVariable Long workerId,
            HttpServletRequest request) {

        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401)
                .body("Unauthorized: Customer ID not found in token");
        }

        customerFavoriteService.removeFavorite(customerId, workerId);

        return ResponseEntity.ok("Worker removed from favorites successfully.");
    }

    @GetMapping
    public ResponseEntity<?> getFavorites(
            HttpServletRequest request) {

        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401)
                .body("Unauthorized: Customer ID not found in token");
        }

        return ResponseEntity.ok(
            customerFavoriteService.getFavorites(customerId)
        );
    }
}
