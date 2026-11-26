package app.controller;

import java.security.Principal;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

import app.dto.MessageDelivery;
import app.dto.WebSocketMessageRequest;
import app.service.MessageService;
import jakarta.validation.Valid;

@Controller
@Validated
public class ChatWebSocketController {

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatWebSocketController(
        MessageService messageService,
        SimpMessagingTemplate messagingTemplate
    ) {
        this.messageService = messageService;
        this.messagingTemplate = messagingTemplate;
    }
    @MessageMapping("/chat.send")
    public void sendMessage(
        @Valid WebSocketMessageRequest request,
        Principal principal
    ) {
        Long senderId = Long.valueOf(principal.getName());

        MessageDelivery delivery =
            messageService.sendRealtimeMessage(
                senderId,
                request.conversationId(),
                request.content()
            );
        messagingTemplate.convertAndSendToUser(
            delivery.recipientId().toString(),
            "/queue/messages",
            delivery.message()
            );

        messagingTemplate.convertAndSendToUser(
            senderId.toString(),
            "/queue/messages",
            delivery.message()
            );
    }
}