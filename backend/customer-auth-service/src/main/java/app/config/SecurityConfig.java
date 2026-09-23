package app.config;

import app.model.User;
import app.repository.UserRepository;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.Customizer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

@Configuration
public class SecurityConfig {

    private final UserRepository userRepository;

    public SecurityConfig(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/auth/**",
                    "/oauth2/**",
                    "/login/**"
                ).permitAll()
                .anyRequest().permitAll()
            )
            .oauth2Login(oauth -> oauth
                .successHandler(googleSuccessHandler())
            );

        return http.build();
    }

    @Bean
    public AuthenticationSuccessHandler googleSuccessHandler() {

        return (request, response, authentication) -> {

            var googleUser =
                    (org.springframework.security.oauth2.core.user.OAuth2User)
                    authentication.getPrincipal();

            String googleId = googleUser.getAttribute("sub");
            String email = googleUser.getAttribute("email");
            String firstname = googleUser.getAttribute("given_name");
            String lastname = googleUser.getAttribute("family_name");

            User user = userRepository.findByEmail(email);

            if (user == null) {

                user = new User();

                user.setGoogleId(googleId);
                user.setEmail(email);
                user.setFirstName(firstname);
                user.setLastName(lastname);

                userRepository.save(user);
            }
            else if (user.getGoogleId() == null) {

                user.setGoogleId(googleId);
                userRepository.save(user);
            }
            
            response.sendRedirect("http://localhost:5173/signup/customer/");
        };
    }
}