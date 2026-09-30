package app.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import app.model.User;

public interface CustomerRepository extends JpaRepository<User, Long> {

    User findByPhone(String phone);

    User findByEmail(String email);
}