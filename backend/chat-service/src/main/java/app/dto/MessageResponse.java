package app.dto;

import java.time.Instant;

import app.model.Message;
import app.model.MessageType;

public record MessageResponse(
    Long id,
    Long conversationId,
    Long senderId,
    String content,
    MessageType type,
    Instant createdAt,
    Instant readAt
) {
    public static MessageResponse from(Message message) {
        return new MessageResponse(
            message.getId(),
            message.getConversation().getId(),
            message.getSenderId(),
            message.getContent(),
            message.getType(),
            message.getCreatedAt(),
            message.getReadAt()
        );
    }
}
