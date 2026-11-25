package app.dto;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;

import app.model.Conversation;
import app.model.Message;

public record ConversationPageResponse(
    List<ConversationResponse> content,
    int page,
    int size,
    long totalElements,
    int totalPages
) {
    public static ConversationPageResponse from(
        Page<Conversation> conversations,
        Long currentUserId,
        Map<Long, Long> unreadCounts,
        Map<Long, ParticipantProfileResponse> profilesByUserId,
        Map<Long, Message> latestMessagesByConversationId
    ) {
        List<ConversationResponse> content = conversations.getContent()
            .stream()
            .map(conversation -> {
                Long otherParticipantId = conversation
                    .getParticipantOneId()
                    .equals(currentUserId)
                        ? conversation.getParticipantTwoId()
                        : conversation.getParticipantOneId();

                return ConversationResponse.from(
                    conversation,
                    currentUserId,
                    unreadCounts.getOrDefault(
                        conversation.getId(),
                        0L
                    ),
                    profilesByUserId.get(otherParticipantId),
                    latestMessagesByConversationId.get(
                        conversation.getId()
                    )
                );
            })
            .toList();

        return new ConversationPageResponse(
            content,
            conversations.getNumber(),
            conversations.getSize(),
            conversations.getTotalElements(),
            conversations.getTotalPages()
        );
    }
}
