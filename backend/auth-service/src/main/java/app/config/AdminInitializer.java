package app.config;

import app.model.User;
import app.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public AdminInitializer(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {

        String email = System.getenv("ADMIN_EMAIL");
        String phone = System.getenv("ADMIN_PHONE");
        String password = System.getenv("ADMIN_PASSWORD");

        if (email == null || phone == null || password == null) {
            throw new IllegalStateException("Admin credentials are not configured");
        }

        if (userRepository.existsByEmail(email)) {
            return;
        }

        User admin = new User(
            phone,
            email,
            "admin",
            encoder.encode(password)
        );

        admin.setVerified(true);

        userRepository.save(admin);
    }
}