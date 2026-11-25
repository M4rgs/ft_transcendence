package app.config;

import java.util.List;
import java.util.Locale;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import app.model.User;
import app.repository.UserRepository;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);

    private final UserRepository userRepository;
    private final AdminBootstrapProperties properties;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public AdminInitializer(UserRepository userRepository, AdminBootstrapProperties properties) 
    {
        this.userRepository = userRepository;
        this.properties = properties;
    }

    @Override
    @Transactional
    public void run(String... args) 
    {
        String email = properties.getEmail()
            .trim()
            .toLowerCase(Locale.ROOT);

        String phone = properties.getPhone().trim();
        String password = properties.getPassword();

        List<User> admins =
            userRepository.findByRoleIgnoreCase("admin");

        if (admins.size() > 1) {
            throw new IllegalStateException(
                "More than one admin account exists"
            );
        }

        if (admins.isEmpty()) {
            createAdmin(email, phone, password);
            return;
        }

        synchronizeAdmin(admins.get(0), email, phone, password);
    }

    private void createAdmin(
        String email,
        String phone,
        String password
    ) {
        if (userRepository.findByEmailIgnoreCase(email) != null) {
            throw new IllegalStateException(
                "Configured admin email belongs to another account"
            );
        }

        if (userRepository.findByPhone(phone) != null) {
            throw new IllegalStateException(
                "Configured admin phone belongs to another account"
            );
        }

        User admin = new User(
            phone,
            email,
            "admin",
            encoder.encode(password)
        );

        admin.setVerified(true);
        userRepository.save(admin);

        logger.info("Admin account initialized");
    }

    private void synchronizeAdmin(
        User admin,
        String email,
        String phone,
        String password
    ) {
        boolean changed = false;

        if (!email.equalsIgnoreCase(admin.getEmail())) {
            User emailOwner =
                userRepository.findByEmailIgnoreCase(email);

            if (
                emailOwner != null
                && !emailOwner.getId().equals(admin.getId())
            ) {
                throw new IllegalStateException(
                    "Configured admin email belongs to another account"
                );
            }

            admin.setEmail(email);
            changed = true;
        }

        if (!Objects.equals(admin.getPhone(), phone)) {
            User phoneOwner = userRepository.findByPhone(phone);

            if (
                phoneOwner != null
                && !phoneOwner.getId().equals(admin.getId())
            ) {
                throw new IllegalStateException(
                    "Configured admin phone belongs to another account"
                );
            }

            admin.setPhone(phone);
            changed = true;
        }

        boolean passwordChanged =
            admin.getPassword() == null
            || !encoder.matches(password, admin.getPassword())
            || encoder.upgradeEncoding(admin.getPassword());

        if (passwordChanged) {
            admin.setPassword(encoder.encode(password));
            changed = true;
        }

        if (!admin.isVerified()) {
            admin.setVerified(true);
            changed = true;
        }

        if (changed) {
            userRepository.save(admin);
            logger.info("Admin account configuration synchronized");
        }

        if (admin.isBanned()) {
            logger.warn(
                "The configured admin account is currently banned"
            );
        }
    }
}