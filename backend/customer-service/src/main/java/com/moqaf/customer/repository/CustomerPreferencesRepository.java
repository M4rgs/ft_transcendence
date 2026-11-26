package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.moqaf.customer.entity.Customer.CustomerPreferences;
import java.util.Optional;

public interface CustomerPreferencesRepository extends JpaRepository<CustomerPreferences, Long>{

    Optional<CustomerPreferences> findByCustomerId(Long customerId);

}