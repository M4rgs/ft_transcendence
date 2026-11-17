
package app.config;

import app.model.User;
import app.repository.UserRepository;
import app.service.JwtService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.ResponseCookie;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;

import java.io.IOException;
import java.util.Map;

@Configuration
public class SecurityConfig {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    public SecurityConfig(
            UserRepository userRepository,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .oauth2Login(oauth -> oauth
                .successHandler(oAuth2SuccessHandler())
                .failureHandler((request, response, exception) -> {

                    HttpSession session = request.getSession(false);

                    if (session != null) {
                        session.removeAttribute("ROLE");
                        session.removeAttribute("OAUTH_FLOW");
                        session.removeAttribute("OAUTH_SIGNUP");
                    }

                    response.sendRedirect(
                        "http://localhost:5173/AuthPage/login?error=oauth"
                    );
                })
            );

        return http.build();
    }

    @Bean
    public AuthenticationSuccessHandler oAuth2SuccessHandler() {

        return (request, response, authentication) -> {

            OAuth2User oauthUser =
                (OAuth2User) authentication.getPrincipal();

            OAuth2AuthenticationToken oauthToken =
                (OAuth2AuthenticationToken) authentication;

            String provider =
                oauthToken.getAuthorizedClientRegistrationId();

            HttpSession session = request.getSession(false);

            String role = null;
            String flow = null;

            if (session != null) {
                role = (String) session.getAttribute("ROLE");
                flow = (String) session.getAttribute("OAUTH_FLOW");
            }

            // Check provider
            if (provider.equals("google")) {

                handleGoogle(
                    oauthUser,
                    request,
                    response,
                    role,
                    flow
                );

                return;
            }

            if (provider.equals("intra")) {

                handleIntra(
                    oauthUser,
                    request,
                    response,
                    role,
                    flow
                );

                return;
            }

            clearOAuthSession(session);

            response.sendRedirect("http://localhost:5173/");
        };
    }

    // =========================
    // GOOGLE
    // =========================

    private void handleGoogle(
            OAuth2User googleUser,
            HttpServletRequest request,
            HttpServletResponse response,
            String role,
            String flow
    ) throws IOException {

        String googleId = googleUser.getAttribute("sub");
        String email = googleUser.getAttribute("email");

        String firstname = googleUser.getAttribute("given_name");
        String lastname = googleUser.getAttribute("family_name");

        if (email == null || googleId == null) {
            response.sendError(400, "Google account information is missing");
            return;
        }

        // Find existing account
        User user = userRepository.findByEmail(email);

        if (user != null) {

            // Existing account: authenticate using its database role.
            // Do not change its role based on the signup URL.

            if (user.getGoogleId() == null) {
                user.setGoogleId(googleId);
                userRepository.save(user);
            }

            clearOAuthSession(request.getSession(false));

            createSession(user, response);

            return;
        }

        // No existing account
        if (!"SIGNUP".equals(flow) || role == null) {

            clearOAuthSession(request.getSession(false));

            response.sendRedirect(
                "http://localhost:5173/AuthPage/login?error=account_not_found"
            );

            return;
        }

        // Preserve information for the signup page
        request.getSession().setAttribute("OAUTH_SIGNUP", Map.of(
            "email", email,
            "firstname", firstname == null ? "" : firstname,
            "lastname", lastname == null ? "" : lastname,
            "googleId", googleId
        ));

        request.getSession().removeAttribute("ROLE");
        request.getSession().removeAttribute("OAUTH_FLOW");

        response.sendRedirect(
            "http://localhost:5173/signup/" + role + "?oauth=google"
        );
    }

    // =========================
    // 42 INTRA
    // =========================

    private void handleIntra(
            OAuth2User intraUser,
            HttpServletRequest request,
            HttpServletResponse response,
            String role,
            String flow
    ) throws IOException {

        String email = intraUser.getAttribute("email");

        String firstname = intraUser.getAttribute("first_name");
        String lastname = intraUser.getAttribute("last_name");

        if (email == null) {
            response.sendError(400, "42 account email is missing");
            return;
        }

        // Find existing account
        User user = userRepository.findByEmail(email);

        if (user != null) {

            // Existing account: use its actual database role.
            clearOAuthSession(request.getSession(false));

            createSession(user, response);

            return;
        }

        // No existing account
        if (!"SIGNUP".equals(flow) || role == null) {

            clearOAuthSession(request.getSession(false));

            response.sendRedirect(
                "http://localhost:5173/AuthPage/login?error=account_not_found"
            );

            return;
        }

        // Preserve information for the signup page
        request.getSession().setAttribute("OAUTH_SIGNUP", Map.of(
            "email", email,
            "firstname", firstname == null ? "" : firstname,
            "lastname", lastname == null ? "" : lastname
        ));

        request.getSession().removeAttribute("ROLE");
        request.getSession().removeAttribute("OAUTH_FLOW");

        response.sendRedirect(
            "http://localhost:5173/signup/" + role + "?oauth=intra"
        );
    }

    // =========================
    // CREATE JWT SESSION
    // =========================

    private void createSession(
            User user,
            HttpServletResponse response
    ) throws IOException {

        String token = jwtService.generateToken(
            user.getId(),
            user.getEmail(),
            user.getRole()
        );

        ResponseCookie cookie =
            ResponseCookie.from("SESSION", token)
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Strict")
                .maxAge(60 * 60 * 24)
                .build();

        response.addHeader("Set-Cookie", cookie.toString());

        // Redirect based on the role stored in the database
        String role = user.getRole().toString().toLowerCase();

        switch (role) {

            case "customer" ->
                response.sendRedirect(
                    "http://localhost:5173/CustomerDashboard"
                );

            case "worker" ->
                response.sendRedirect(
                    "http://localhost:5173/worker-dashboard"
                );

            case "company" ->
                response.sendRedirect(
                    "http://localhost:5173/CompanyDashboard"
                );

            case "admin" ->
                response.sendRedirect(
                    "http://localhost:5173/admin"
                );

            default ->
                response.sendRedirect(
                    "http://localhost:5173/"
                );
        }
    }

    // =========================
    // CLEAR TEMPORARY OAUTH DATA
    // =========================

    private void clearOAuthSession(HttpSession session) {

        if (session == null) {
            return;
        }

        session.removeAttribute("ROLE");
        session.removeAttribute("OAUTH_FLOW");
    }
}
