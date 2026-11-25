package app.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import app.dto.MessagePageResponse;
import app.dto.ReadMessagesResponse;
import app.service.JwtService;
import app.service.MessageService;

@RestController
@RequestMapping("/api/chat/conversations/{conversationId}")
public class MessageController {

    private final MessageService messageService;
    private final JwtService jwtService;

    public MessageController(
        MessageService messageService,
        JwtService jwtService
    ) {
        this.messageService = messageService;
        this.jwtService = jwtService;
    }

    @GetMapping("/messages")
    public MessagePageResponse getMessages(
        @CookieValue(value = "SESSION", required = false) String token,
        @PathVariable Long conversationId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "30") int size
    ) {
        Long currentUserId = getAuthenticatedUserId(token);
        return messageService.getMessages(
            currentUserId,
            conversationId,
            page,
            size
        );
    }

    @PatchMapping("/read")
    public ReadMessagesResponse markAsRead(
        @CookieValue(value = "SESSION", required = false) String token,
        @PathVariable Long conversationId
    ) {
        Long currentUserId = getAuthenticatedUserId(token);
        return messageService.markAsRead(currentUserId, conversationId);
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
