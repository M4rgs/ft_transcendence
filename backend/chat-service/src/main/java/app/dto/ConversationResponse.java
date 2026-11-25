package app.dto;

import java.time.Instant;

import app.model.Conversation;
import app.model.Message;

public record ConversationResponse(
    Long id,
    Long otherParticipantId,
    String otherParticipantRole,
    String otherParticipantName,
    String otherParticipantImage,
    Instant createdAt,
    Instant updatedAt,
    String lastMessageContent,
    Long lastMessageSenderId,
    Instant lastMessageAt,
    long unreadCount
) {
    public static ConversationResponse from(
        Conversation conversation,
        Long currentUserId,
        long unreadCount,
        ParticipantProfileResponse participant,
        Message latestMessage
    ) {
        Long otherParticipantId = conversation.getParticipantOneId().equals(currentUserId)
                ? conversation.getParticipantTwoId()
                : conversation.getParticipantOneId();

        return new ConversationResponse(
            conversation.getId(),
            otherParticipantId,
            participant == null ? null : participant.role(),
            participant == null
                ? "User #" + otherParticipantId
                : participant.displayName(),
            participant == null ? null : participant.imageUrl(),
            conversation.getCreatedAt(),
            conversation.getUpdatedAt(),
            latestMessage == null ? null : latestMessage.getContent(),
            latestMessage == null ? null : latestMessage.getSenderId(),
            latestMessage == null ? null : latestMessage.getCreatedAt(),
            unreadCount
        );
    }
}
