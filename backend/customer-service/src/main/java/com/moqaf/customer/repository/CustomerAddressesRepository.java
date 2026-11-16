package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.moqaf.customer.entity.Customer.CustomerAddresses;

public interface CustomerAddressesRepository extends JpaRepository<CustomerAddresses, Long> {
    
    CustomerAddresses findByCustomer_CustomerId(Long customerId);
    Long  countByCustomer_CustomerId(Long customerId);
}
