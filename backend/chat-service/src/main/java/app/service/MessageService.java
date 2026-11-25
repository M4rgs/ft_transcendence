package app.service;

import java.time.Instant;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import app.dto.MessageDelivery;
import app.dto.AuthUserResponse;
import app.dto.MessagePageResponse;
import app.dto.MessageResponse;
import app.dto.ReadMessagesResponse;
import app.model.Conversation;
import app.model.Message;
import app.model.MessageType;
import app.repository.ConversationRepository;
import app.repository.MessageRepository;

@Service
public class MessageService {

    private static final int MAX_MESSAGE_LENGTH = 2000;

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final AuthServiceClient authServiceClient;

    public MessageService(
        MessageRepository messageRepository,
        ConversationRepository conversationRepository,
        AuthServiceClient authServiceClient
    ) {
        this.messageRepository = messageRepository;
        this.conversationRepository = conversationRepository;
        this.authServiceClient = authServiceClient;
    }

    @Transactional(readOnly = true)
    public MessagePageResponse getMessages(
        Long currentUserId,
        Long conversationId,
        int page,
        int size
    ) {
        validatePagination(page, size);
        requireActiveUser(currentUserId);
        requireMembership(conversationId, currentUserId);

        Pageable pageable = PageRequest.of(page, size);
        Page<Message> messages = messageRepository
            .findByConversationIdOrderByCreatedAtDesc(
                conversationId,
                pageable
            );

        return MessagePageResponse.from(messages);
    }

    @Transactional
    public ReadMessagesResponse markAsRead(
        Long currentUserId,
        Long conversationId
    ) {
        requireActiveUser(currentUserId);
        requireMembership(conversationId, currentUserId);

        int updatedMessages = messageRepository.markReceivedMessagesAsRead(
            conversationId,
            currentUserId,
            Instant.now()
        );

        return new ReadMessagesResponse(updatedMessages);
    }

    private Conversation requireMembership(
        Long conversationId,
        Long currentUserId
    ) {
        Conversation conversation = conversationRepository
            .findById(conversationId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Conversation not found"
            ));

        boolean isParticipant = conversation.getParticipantOneId()
            .equals(currentUserId)
            || conversation.getParticipantTwoId().equals(currentUserId);

        if (!isParticipant) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You are not a participant in this conversation"
            );
        }

        return conversation;
    }

    private void requireActiveUser(Long userId) {
        try {
            AuthUserResponse user = authServiceClient.getUser(userId);

            if (user == null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Auth service returned an empty response"
                );
            }

            if (user.banned()) {
                throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Banned users cannot use chat"
                );
            }
        } catch (HttpClientErrorException.NotFound exception) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Authenticated user no longer exists"
            );
        } catch (RestClientException exception) {
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Auth service is unavailable"
            );
        }
    }

    private void validatePagination(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "page must be >= 0 and size must be between 1 and 100"
            );
        }
    }
    @Transactional
    public MessageDelivery sendRealtimeMessage(
        Long currentUserId,
        Long conversationId,
        String content
    ) {
        return createMessageDelivery(
            currentUserId,
            conversationId,
            content
        );
    }
    
    private MessageDelivery createMessageDelivery(
        Long currentUserId,
        Long conversationId,
        String content
    ) {
        String normalizedContent = validateAndNormalizeContent(content);

        requireActiveUser(currentUserId);

        Conversation conversation = requireMembership(
            conversationId,
            currentUserId
        );

        Message message = messageRepository.save(new Message(
            conversation,
            currentUserId,
            normalizedContent,
            MessageType.TEXT
        ));

        conversation.touch();
        conversationRepository.save(conversation);

        Long recipientId =
            conversation.getParticipantOneId().equals(currentUserId)
                ? conversation.getParticipantTwoId()
                : conversation.getParticipantOneId();

        return new MessageDelivery(
            recipientId,
            MessageResponse.from(message)
        );
    }

    private String validateAndNormalizeContent(String content) {
        if (content == null || content.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Message content cannot be empty"
            );
        }

        String normalizedContent = content.trim();

        if (normalizedContent.length() > MAX_MESSAGE_LENGTH) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Message content cannot exceed "
                    + MAX_MESSAGE_LENGTH
                    + " characters"
            );
        }

        return normalizedContent;
    }
}
