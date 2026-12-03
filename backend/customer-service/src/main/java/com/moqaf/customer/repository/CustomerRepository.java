package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import com.moqaf.customer.entity.Customer.Customer;
import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Customer c where c.customerId = :id")
    Optional<Customer> findByIdForUpdate(@Param("id") Long id);

    Customer findByCustomerId(Long CustomerId);

    List<Customer> findAllByCustomerIdIn(List<Long> userIds);
    
} 