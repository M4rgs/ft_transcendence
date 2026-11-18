package com.moqaf.customer.repository;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.moqaf.customer.entity.Customer.CustomerStatus;

@Repository 
public interface  CustomerStatusRepository extends JpaRepository<CustomerStatus, Long> {
    
    
}
