package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.moqaf.customer.entity.Customer.CustomerAddresses;
import java.util.List;

public interface CustomerAddressesRepository extends JpaRepository<CustomerAddresses, Long> {
    
    List<CustomerAddresses> findByCustomer_CustomerId(Long customerId);
    
    Long  countByCustomer_CustomerId(Long customerId);
}
