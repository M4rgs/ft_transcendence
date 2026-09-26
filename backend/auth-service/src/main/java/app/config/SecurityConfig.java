package app.config;

import app.model.Customer;
import app.repository.CustomerRepository;
import app.service.JwtService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.ResponseCookie;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

@Configuration
public class SecurityConfig {

    private final CustomerRepository customerRepository;

    public SecurityConfig(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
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
                .failureHandler((request, response, exception) -> {
                    response.sendRedirect("http://localhost:5173/");
                })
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

            Customer customer = customerRepository.findByEmail(email);

            if (customer == null) {

                customer = new Customer();

                customer.setGoogleId(googleId);
                customer.setEmail(email);
                customer.setFirstName(firstname);
                customer.setLastName(lastname);
                customer.setRole("customer");

                customerRepository.save(customer);
            }
            else if (customer.getGoogleId() == null) {

                customer.setGoogleId(googleId);
                customerRepository.save(customer);
            }
            String token = JwtService.generateToken(customer.getEmail(), customer.getRole());

            ResponseCookie cookie = ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

            response.addHeader("Set-Cookie", cookie.toString());
            response.sendRedirect("http://localhost:5173/");
        };
    }
}