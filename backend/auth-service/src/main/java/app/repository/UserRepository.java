package app.repository;

import app.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByPhone(String phone);

    User findByEmail(String email);

    List<User> findByRoleAndIsVerifiedFalse(String role);

    List<User> findByRole(String role);

}