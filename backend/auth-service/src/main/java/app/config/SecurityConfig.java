package app.config;

import app.model.User;
import app.repository.UserRepository;
import app.service.JwtService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.ResponseCookie;
import org.springframework.beans.factory.annotation.Value;

import java.io.IOException;
import java.util.Map;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

import app.model.InitializeCustomerRequest;
import org.springframework.web.client.RestClient;


@Configuration
public class SecurityConfig {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final RestClient.Builder restClientBuilder;
    private final String publicBaseUrl;


    public SecurityConfig(
            UserRepository userRepository,
            JwtService jwtService,
            RestClient.Builder restClientBuilder,
            @Value("${PUBLIC_BASE_URL}") String publicBaseUrl) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.restClientBuilder = restClientBuilder;
        this.publicBaseUrl = publicBaseUrl;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .oauth2Login(oauth -> oauth
                .authorizationEndpoint(authorization ->
                    authorization.baseUri("/api/auth/oauth2/authorization"))
                .redirectionEndpoint(redirection ->
                    redirection.baseUri("/api/auth/oauth2/callback/*"))
                .successHandler(oAuth2SuccessHandler())
                .failureHandler((request, response, exception) -> {
                    exception.printStackTrace();
                    response.sendRedirect(publicBaseUrl + "/");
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
                handleGoogle(user, request, response, role);
                return;
            }

            if (registrationId.equals("intra")) {
                handleIntra(user, request, response, role);
                return;
            }

        };
    }

    private void handleGoogle(OAuth2User googleUser, HttpServletRequest request, HttpServletResponse response, String role) throws IOException {

        String googleId = googleUser.getAttribute("sub");
        String email = googleUser.getAttribute("email");
        String firstname = googleUser.getAttribute("given_name");
        String lastname = googleUser.getAttribute("family_name");

        User user = userRepository.findByEmail(email);

        if (user != null || (role == null && user != null)) {
            if (user.getGoogleId() == null) {
                user.setGoogleId(googleId);
                userRepository.save(user);
            }
            createSession(user, response, user.getRole());
            return;
        }
        if (role == null) {
            response.sendRedirect(publicBaseUrl + "/AuthPage/Welcome");
            return;
        }

        if ("customer".equals(role) ) {
            customerHandler(request, response, email, firstname, lastname, googleId, role);
            return;
        }
        
        request.getSession().setAttribute("OAUTH_SIGNUP", Map.of(
            "email", email,
            "firstname", firstname == null ? "" : firstname,
            "lastname", lastname == null ? "" : lastname,
            "googleId", googleId
        ));        
        response.sendRedirect(publicBaseUrl + "/signup/" + role + "?oauth=google");
    }

    private void handleIntra(OAuth2User intraUser, HttpServletRequest request, HttpServletResponse response, String role) throws IOException {

        String email = intraUser.getAttribute("email");
        String firstname = intraUser.getAttribute("first_name");
        String lastname = intraUser.getAttribute("last_name");

        User user = userRepository.findByEmail(email);
        if (user != null || (role == null && user != null)) {
            createSession(user, response, user.getRole());
            return;
        }

        if (role == null) {
            response.sendRedirect(publicBaseUrl + "/AuthPage/Welcome");
            return;
        }

        if ("customer".equals(role) ) {
            customerHandler(request, response, email, firstname, lastname, null, role);
            return;
        }

        request.getSession().setAttribute("OAUTH_SIGNUP", Map.of(
            "email", email,
            "firstname", firstname == null ? "" : firstname,
            "lastname", lastname == null ? "" : lastname
        ));

        response.sendRedirect(publicBaseUrl + "/signup/" + role + "?oauth=intra");
    }

    private void createSession( User user, HttpServletResponse response, String role) throws IOException{

        String token = jwtService.generateToken(
            user.getId(),
            user.getEmail(),
            user.getRole()
        );

        ResponseCookie cookie =
            ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

        response.addHeader("Set-Cookie",cookie.toString());

        response.sendRedirect(publicBaseUrl + "/" + role + "dashboard");

    }

    private void customerHandler(HttpServletRequest request, HttpServletResponse response, String email, String firstname, String lastname, String googleId, String role) throws IOException {

        User user = new User();
        user.setEmail(email);
        if (googleId != null)
            user.setGoogleId(googleId);
        user.setRole("customer");
        userRepository.save(user);

        InitializeCustomerRequest customerRequest = new InitializeCustomerRequest();

        customerRequest.setId(user.getId());
        customerRequest.setFirstname(firstname);
        customerRequest.setLastName(lastname);
        customerRequest.setPhonenumber(null);
        customerRequest.setEmail(email);

        try{
            restClientBuilder.build()
            .post()
            .uri("http://customer-service:8891/api/customer/initialize")
            .body(customerRequest)
            .retrieve()
            .toBodilessEntity();
        }
        catch(Exception e){
            userRepository.delete(user);
            return ;
        }

        createSession(user, response, role);
    }

}