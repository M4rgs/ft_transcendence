package com.moqaf.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.moqaf.customer.entity.Customer.CustomerPreferences;

public interface CustomerPreferencesRepository extends JpaRepository<CustomerPreferences, Long>{

    CustomerPreferences findByCustomerId(Long CustomerId);


}