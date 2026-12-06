package app.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Arrays;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer 
{
    private final JwtHandshakeInterceptor handshakeInterceptor;
    private final JwtHandshakeHandler handshakeHandler;
    private final String[] allowedOrigins;


    public WebSocketConfig(
    JwtHandshakeInterceptor handshakeInterceptor,
    JwtHandshakeHandler handshakeHandler,
    @Value("${chat.allowed-origins}") String allowedOrigins
    ) 
    {
        this.handshakeInterceptor = handshakeInterceptor;
        this.handshakeHandler = handshakeHandler;
        this.allowedOrigins = Arrays.stream(allowedOrigins.split(","))
            .map(String::trim)
            .filter(origin -> !origin.isEmpty())
            .toArray(String[]::new);
    }

    @Override
    public void configureMessageBroker(
        MessageBrokerRegistry registry
    ) 
    {
        registry.enableSimpleBroker("/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(
        StompEndpointRegistry registry
    ) 
    {
        registry
            .addEndpoint("/ws-chat")
            .addInterceptors(handshakeInterceptor)
            .setHandshakeHandler(handshakeHandler)
            .setAllowedOrigins(allowedOrigins);
    }
}
