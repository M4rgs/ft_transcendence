package app.controller;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import app.dto.ConversationPageResponse;
import app.dto.ConversationResponse;
import app.dto.CreateConversationRequest;
import app.service.ConversationService;
import app.service.JwtService;
import jakarta.validation.Valid;

@Validated
@RestController
@RequestMapping("/api/chat/conversations")
public class ConversationController {

    private final ConversationService conversationService;
    private final JwtService jwtService;

    public ConversationController(
        ConversationService conversationService,
        JwtService jwtService
    ) {
        this.conversationService = conversationService;
        this.jwtService = jwtService;
    }

    @PostMapping
    public ConversationResponse findOrCreate(
        @CookieValue(value = "SESSION", required = false) String token,
        @Valid @RequestBody CreateConversationRequest request
    ) 
    {
        Long currentUserId = getAuthenticatedUserId(token);
        return conversationService.findOrCreate(currentUserId, request.recipientId());
    }

    @GetMapping
    public ConversationPageResponse getConversations(
        @CookieValue(value = "SESSION", required = false) String token,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        Long currentUserId = getAuthenticatedUserId(token);
        return conversationService.getConversations(
            currentUserId,
            page,
            size
        );
    }

    private Long getAuthenticatedUserId(String token) {
        if (token == null || !jwtService.isValid(token)) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Authentication required"
            );
        }

        return jwtService.getUserId(token);
    }
}
