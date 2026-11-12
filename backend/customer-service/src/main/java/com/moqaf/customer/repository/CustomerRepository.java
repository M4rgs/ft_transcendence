package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.moqaf.customer.entity.Customer.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Customer findByCustomerId(Long CustomerId);
    
} 