package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.moqaf.customer.entity.Customer.CustomerFavorite; 
import java.util.List;
import java.util.Optional;

public interface CustomerFavoriteRepository extends JpaRepository<CustomerFavorite, Long> {
    
    long countByCustomer_CustomerId(Long customerId);

    boolean existsByCustomer_CustomerIdAndWorkerId(
        Long customerId,
        Long workerId
    );

    Optional<CustomerFavorite> findByCustomer_CustomerIdAndWorkerId(
        Long customerId,
        Long workerId
    );

    List<CustomerFavorite> findAllByCustomer_CustomerId(
        Long customerId
    );

    void deleteByCustomer_CustomerIdAndWorkerId(
        Long customerId,
        Long workerId
    );
    
}
