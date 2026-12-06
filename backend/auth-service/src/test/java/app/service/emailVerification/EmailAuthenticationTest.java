package app.service.emailVerification;

import java.time.LocalDateTime;
import java.util.Optional;

import app.controller.LoginController;
import app.controller.forgotPassword.EmailService;
import app.controller.forgotPassword.ForgotPassword;
import app.model.LoginRequest;
import app.model.User;
import app.model.emailVerification.entity.EmailVerification;
import app.repository.UserRepository;
import app.repository.emailVerification.EmailVerificationRepository;
import app.service.JwtService;
import jakarta.mail.MessagingException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class EmailAuthenticationTest {

    private static final String EMAIL = "test@example.invalid";
    private static final String CODE = "135790";
    private static final String CHALLENGE = "11111111-1111-1111-1111-111111111111";

    @Test
    void passwordOnlyStartsChallengeAndCodeIssuesSession() {
        var users = mock(UserRepository.class);
        var jwt = mock(JwtService.class);
        var verification = mock(EmailVerificationService.class);
        var controller = new LoginController(users, jwt, verification);
        var account = new User("0000000000", EMAIL, "customer", new BCryptPasswordEncoder().encode("Example!123"));
        org.springframework.test.util.ReflectionTestUtils.setField(account, "id", 10L);
        when(users.findByEmailIgnoreCase(EMAIL)).thenReturn(account);
        when(verification.startLoginChallenge(10L, account.getPassword())).thenReturn(CHALLENGE);

        var login = new LoginRequest();
        login.setEmail(EMAIL);
        login.setPassword("Example!123");
        var started = controller.login(login, new MockHttpServletRequest());
        assertEquals(HttpStatus.ACCEPTED, started.getStatusCode());
        assertEquals(CHALLENGE, started.getBody().get("challengeId"));
        assertNull(started.getHeaders().getFirst("Set-Cookie"));
        verifyNoInteractions(jwt);

        when(verification.verifyLoginChallenge(CHALLENGE, CODE)).thenReturn(account);
        when(jwt.generateToken(10L, EMAIL, "customer")).thenReturn("session-value");
        var response = new MockHttpServletResponse();
        controller.verifyLogin(new LoginController.LoginVerification(CHALLENGE, CODE), response);
        assertTrue(response.getHeader("Set-Cookie").startsWith("SESSION=session-value"));
    }

    @Test
    void loginCodeTracksFailuresAndRejectsReplay() {
        var records = mock(EmailVerificationRepository.class);
        var users = mock(UserRepository.class);
        var service = new EmailVerificationService(mock(EmailService.class), users, mock(ForgotPassword.class),
                records, new RegistrationVerificationTokenService(records));
        var row = new EmailVerification();
        row.setEmail(EMAIL);
        row.setLoginUserId(10L);
        row.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        row.setUsed(false);
        row.setAttempts(0);
        row.setCodeHash(new BCryptPasswordEncoder().encode(CODE));
        when(records.findByLoginChallenge(CHALLENGE)).thenReturn(Optional.of(row));
        var account = new User("0000000000", EMAIL, "worker", "hash");
        when(users.findById(10L)).thenReturn(Optional.of(account));

        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(ResponseStatusException.class,
                () -> service.verifyLoginChallenge(CHALLENGE, "000000")).getStatusCode());
        assertEquals(1, row.getAttempts());
        assertSame(account, service.verifyLoginChallenge(CHALLENGE, CODE));
        assertEquals(HttpStatus.GONE, assertThrows(ResponseStatusException.class,
                () -> service.verifyLoginChallenge(CHALLENGE, CODE)).getStatusCode());
    }

    @Test
    void emailDeliveryFailureReturnsTooManyRequests() throws MessagingException {
        var records = mock(EmailVerificationRepository.class);
        var users = mock(UserRepository.class);
        var mail = mock(EmailService.class);
        var codes = mock(ForgotPassword.class);
        when(codes.GenerateCode()).thenReturn(CODE);
        doThrow(new MessagingException("Delivery failed")).when(mail).sendOtpEmail(EMAIL, CODE);
        var service = new EmailVerificationService(mail, users, codes, records,
                new RegistrationVerificationTokenService(records));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, assertThrows(ResponseStatusException.class,
                () -> service.sendVerificationCode(EMAIL)).getStatusCode());
    }

    @Test
    void signupTokenRejectsMissingWrongEmailAndReplay() {
        var records = mock(EmailVerificationRepository.class);
        var tokens = new RegistrationVerificationTokenService(records);
        String token = tokens.createToken(EMAIL, 12L);
        assertThrows(ResponseStatusException.class, () -> tokens.consume(null, EMAIL));
        assertThrows(ResponseStatusException.class, () -> tokens.consume(token, "another@example.invalid"));
        verifyNoInteractions(records);

        when(records.consumeRegistration(eq(12L), eq(EMAIL), any(LocalDateTime.class))).thenReturn(1, 0);
        tokens.consume(token, EMAIL);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> tokens.consume(token, EMAIL)).getStatusCode());
    }
}
