package app.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import app.model.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Customer findByPhone(String phone);

    Customer findByEmail(String email);
}