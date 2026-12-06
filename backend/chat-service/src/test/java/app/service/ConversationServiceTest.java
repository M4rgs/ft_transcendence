package app.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AuthUserResponse;
import app.dto.ConversationPageResponse;
import app.dto.ConversationResponse;
import app.dto.CustomerBatchResponse;
import app.dto.CustomerPersonalInfoResponse;
import app.dto.CustomerProfileResponse;
import app.model.Conversation;
import app.repository.ConversationRepository;
import app.repository.MessageRepository;

@ExtendWith(MockitoExtension.class)
class ConversationServiceTest {

    @Mock
    private ConversationRepository conversationRepository;

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private AuthServiceClient authServiceClient;

    @Mock
    private WorkerServiceClient workerServiceClient;

    @Mock
    private CustomerServiceClient customerServiceClient;

    @Mock
    private CompanyServiceClient companyServiceClient;

    private ConversationService conversationService;

    @BeforeEach
    void setUp() {
        conversationService = new ConversationService(
            conversationRepository,
            messageRepository,
            authServiceClient,
            workerServiceClient,
            customerServiceClient,
            companyServiceClient
        );
    }

    @Test
    void findOrCreateReturnsExistingWorkerCustomerConversation() {
        Conversation conversation = conversation(10L, 2L, 50L);
        String avatar = "/api/customer/profile/avatar/50/avatar.png";

        when(authServiceClient.getUser(2L))
            .thenReturn(user(2L, "worker", false));
        when(authServiceClient.getUser(50L))
            .thenReturn(user(50L, "customer", false));
        when(customerServiceClient.getCustomers(List.of(50L)))
            .thenReturn(new CustomerBatchResponse(List.of(new CustomerProfileResponse(
                50L, new CustomerPersonalInfoResponse("Sam", "Taylor", avatar)
            )), List.of()));
        when(conversationRepository.findByParticipantPairKey("2:50"))
            .thenReturn(Optional.of(conversation));
        when(messageRepository
            .countByConversationIdAndSenderIdNotAndReadAtIsNull(
                10L,
                2L
            ))
            .thenReturn(3L);

        ConversationResponse response = conversationService
            .findOrCreate(2L, 50L);

        assertEquals(10L, response.id());
        assertEquals(50L, response.otherParticipantId());
        assertEquals(avatar, response.otherParticipantImage());
        assertEquals(3L, response.unreadCount());
        verify(conversationRepository, never()).saveAndFlush(any());
    }

    @Test
    void findOrCreateRejectsConversationWithSelf() {
        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> conversationService.findOrCreate(2L, 2L)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(
            authServiceClient,
            conversationRepository,
            messageRepository
        );
    }

    @Test
    void findOrCreateRejectsCustomerCompanyPair() {
        when(authServiceClient.getUser(50L))
            .thenReturn(user(50L, "customer", false));
        when(authServiceClient.getUser(70L))
            .thenReturn(user(70L, "company", false));

        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> conversationService.findOrCreate(50L, 70L)
        );

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verifyNoInteractions(conversationRepository, messageRepository);
    }

    @Test
    void findOrCreateRejectsBannedParticipant() {
        when(authServiceClient.getUser(2L))
            .thenReturn(user(2L, "worker", false));
        when(authServiceClient.getUser(50L))
            .thenReturn(user(50L, "customer", true));

        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> conversationService.findOrCreate(2L, 50L)
        );

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verifyNoInteractions(conversationRepository, messageRepository);
    }

    @Test
    void getConversationsMapsUnreadCountsWithOneBatchQuery() {
        Conversation first = conversation(10L, 2L, 50L);
        Conversation second = conversation(11L, 2L, 58L);

        when(authServiceClient.getUser(2L))
            .thenReturn(user(2L, "worker", false));
        when(conversationRepository
            .findByParticipantOneIdOrParticipantTwoIdOrderByUpdatedAtDesc(
                eq(2L),
                eq(2L),
                any(Pageable.class)
            ))
            .thenReturn(new PageImpl<>(List.of(first, second)));
        when(messageRepository.countUnreadByConversationIds(
            List.of(10L, 11L),
            2L
        )).thenReturn(List.<Object[]>of(
            new Object[] {10L, 4L}
        ));

        ConversationPageResponse response = conversationService
            .getConversations(2L, 0, 20);

        assertEquals(2, response.content().size());
        assertEquals(4L, response.content().get(0).unreadCount());
        assertEquals(0L, response.content().get(1).unreadCount());
        verify(messageRepository).countUnreadByConversationIds(
            List.of(10L, 11L),
            2L
        );
    }

    @Test
    void getConversationsRejectsInvalidPaginationBeforeCallingServices() {
        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> conversationService.getConversations(2L, -1, 20)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(
            authServiceClient,
            conversationRepository,
            messageRepository
        );
    }

    private AuthUserResponse user(
        Long id,
        String role,
        boolean banned
    ) {
        return new AuthUserResponse(id, role, banned);
    }

    private Conversation conversation(
        Long id,
        Long participantOneId,
        Long participantTwoId
    ) {
        Conversation conversation = mock(Conversation.class);

        when(conversation.getId()).thenReturn(id);
        when(conversation.getParticipantOneId())
            .thenReturn(participantOneId);
        when(conversation.getParticipantTwoId())
            .thenReturn(participantTwoId);

        return conversation;
    }
}
