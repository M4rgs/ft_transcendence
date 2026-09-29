package app.config;

import app.model.Customer;
import app.repository.CustomerRepository;
import app.service.JwtService;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.ResponseCookie;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

@Configuration
public class SecurityConfig {

    private final CustomerRepository customerRepository;

    public SecurityConfig(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {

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
                .successHandler(oAuth2SuccessHandler())
                .failureHandler((request, response, exception) -> {
                    exception.printStackTrace();
                    response.sendRedirect("http://localhost:5173/");
                })
            );

        return http.build();
    }

    @Bean
    public AuthenticationSuccessHandler oAuth2SuccessHandler() {

        return (request, response, authentication) -> {

            OAuth2User user = (OAuth2User) authentication.getPrincipal();

            OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;

            String registrationId = oauthToken.getAuthorizedClientRegistrationId();

            String role = (String) request.getSession().getAttribute("ROLE");

            request.getSession().removeAttribute("ROLE");

            if (registrationId.equals("google")) {
                handleGoogle(user, response, role);
                return;
            }

            if (registrationId.equals("intra")) {
                handleIntra(user, response, role);
                return;
            }

            response.sendRedirect("http://localhost:5173/");
        };
    }

    private void handleGoogle( OAuth2User googleUser, HttpServletResponse response, String role) {

        String googleId = googleUser.getAttribute("sub");
        String email = googleUser.getAttribute("email");
        String firstname = googleUser.getAttribute("given_name");
        String lastname = googleUser.getAttribute("family_name");

        Customer customer =
            customerRepository.findByEmail(email);

        if (customer == null) {

            customer = new Customer();

            customer.setGoogleId(googleId);
            customer.setEmail(email);
            customer.setFirstName(firstname);
            customer.setLastName(lastname);
            customer.setRole(role);

            customerRepository.save(customer);
        }
        else if (customer.getGoogleId() == null) {

            customer.setGoogleId(googleId);

            customerRepository.save(customer);
        }

        createSession(customer, response);
    }

    private void handleIntra( OAuth2User intraUser, HttpServletResponse response, String role)  {

        String intraId = String.valueOf((Object) intraUser.getAttribute("id"));

        String email = intraUser.getAttribute("email");

        String firstname = intraUser.getAttribute("first_name");

        String lastname = intraUser.getAttribute("last_name");


        Customer customer = customerRepository.findByEmail(email);

        if (customer == null) {

            customer = new Customer();

            customer.setEmail(email);
            customer.setFirstName(firstname);
            customer.setLastName(lastname);
            customer.setRole(role);

            customerRepository.save(customer);
        }

        createSession(customer, response);
    }

    private void createSession( Customer customer, HttpServletResponse response) {

        String token = JwtService.generateToken(
            customer.getEmail(),
            customer.getRole()
        );

        ResponseCookie cookie =
            ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

        response.addHeader(
            "Set-Cookie",
            cookie.toString()
        );
        try{
        response.sendRedirect("http://localhost:5173/");

        }
        catch(Exception e){}
    }
}