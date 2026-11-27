package app.config;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.util.WebUtils;

import app.service.JwtService;
import jakarta.servlet.http.Cookie;

@Component
public class JwtHandshakeInterceptor
    implements HandshakeInterceptor {

    private final JwtService jwtService;

    public JwtHandshakeInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public boolean beforeHandshake(
        ServerHttpRequest request,
        ServerHttpResponse response,
        WebSocketHandler wsHandler,
        Map<String, Object> attributes
    ) {
        if (
            !(request instanceof ServletServerHttpRequest servletRequest)
        ) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        Cookie sessionCookie = WebUtils.getCookie(
            servletRequest.getServletRequest(),
            "SESSION"
        );

        if (
            sessionCookie == null
            || !jwtService.isValid(sessionCookie.getValue())
        ) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        Long userId = jwtService.getUserId(
            sessionCookie.getValue()
        );

        attributes.put("userId", userId.toString());

        return true;
    }

    @Override
    public void afterHandshake(
        ServerHttpRequest request,
        ServerHttpResponse response,
        WebSocketHandler wsHandler,
        Exception exception
    ) {
        // Nothing required after the handshake
    }
}