package app.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AuthUserResponse;
import app.dto.CompanyBatchResponse;
import app.dto.CompanyProfileResponse;
import app.dto.ConversationPageResponse;
import app.dto.ConversationResponse;
import app.dto.CustomerBatchResponse;
import app.dto.CustomerProfileResponse;
import app.dto.ParticipantProfileResponse;
import app.dto.WorkerProfileResponse;
import app.model.Conversation;
import app.model.Message;
import app.repository.ConversationRepository;
import app.repository.MessageRepository;

@Service
public class ConversationService {

    private static final Logger logger = LoggerFactory.getLogger(
        ConversationService.class
    );

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final AuthServiceClient authServiceClient;
    private final WorkerServiceClient workerServiceClient;
    private final CustomerServiceClient customerServiceClient;
    private final CompanyServiceClient companyServiceClient;

    public ConversationService(
        ConversationRepository conversationRepository,
        MessageRepository messageRepository,
        AuthServiceClient authServiceClient,
        WorkerServiceClient workerServiceClient,
        CustomerServiceClient customerServiceClient,
        CompanyServiceClient companyServiceClient
    ) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.authServiceClient = authServiceClient;
        this.workerServiceClient = workerServiceClient;
        this.customerServiceClient = customerServiceClient;
        this.companyServiceClient = companyServiceClient;
    }

    @Transactional
    public ConversationResponse findOrCreate(
        Long currentUserId,
        Long recipientId
    ) {
        if (currentUserId.equals(recipientId)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "You cannot start a conversation with yourself"
            );
        }

        AuthUserResponse currentUser = loadUser(currentUserId);
        AuthUserResponse recipient = loadUser(recipientId);

        validateCanChat(currentUser, recipient);

        Long participantOneId = Math.min(currentUserId, recipientId);
        Long participantTwoId = Math.max(currentUserId, recipientId);
        String participantPairKey = participantOneId + ":" + participantTwoId;

        Conversation conversation = conversationRepository
            .findByParticipantPairKey(participantPairKey)
            .orElseGet(() -> findOrInsertConversation(
                participantOneId,
                participantTwoId,
                participantPairKey
            ));

        long unreadCount = messageRepository
            .countByConversationIdAndSenderIdNotAndReadAtIsNull(
                conversation.getId(),
                currentUserId
            );

        Map<Long, ParticipantProfileResponse> profilesByUserId =
            loadParticipantProfiles(List.of(recipient));

        Message latestMessage = messageRepository
            .findLatestByConversationIds(List.of(conversation.getId()))
            .stream()
            .findFirst()
            .orElse(null);

        return ConversationResponse.from(
            conversation,
            currentUserId,
            unreadCount,
            profilesByUserId.get(recipientId),
            latestMessage
        );
    }

    @Transactional(readOnly = true)
    public ConversationPageResponse getConversations(
        Long currentUserId,
        int page,
        int size
    ) {
        validatePagination(page, size);
        loadActiveUser(currentUserId);

        Pageable pageable = PageRequest.of(page, size);
        Page<Conversation> conversations = conversationRepository
            .findByParticipantOneIdOrParticipantTwoIdOrderByUpdatedAtDesc(
                currentUserId,
                currentUserId,
                pageable
            );

        List<Long> participantIds = conversations.getContent()
            .stream()
            .map(conversation ->
                conversation.getParticipantOneId().equals(currentUserId)
                    ? conversation.getParticipantTwoId()
                    : conversation.getParticipantOneId()
            )
            .distinct()
            .toList();

        List<AuthUserResponse> participants = participantIds.isEmpty()
            ? List.of()
            : authServiceClient.getUsers(participantIds);

        Map<Long, ParticipantProfileResponse> profilesByUserId =
            loadParticipantProfiles(participants);

        List<Long> conversationIds = conversations.getContent()
            .stream()
            .map(Conversation::getId)
            .toList();

        Map<Long, Long> unreadCounts = conversationIds.isEmpty()
            ? Map.of()
            : messageRepository
                .countUnreadByConversationIds(
                    conversationIds,
                    currentUserId
                )
                .stream()
                .collect(Collectors.toMap(
                    row -> ((Number) row[0]).longValue(),
                    row -> ((Number) row[1]).longValue()
                ));

        Map<Long, Message> latestMessagesByConversationId =
            conversationIds.isEmpty()
                ? Map.of()
                : messageRepository
                    .findLatestByConversationIds(conversationIds)
                    .stream()
                    .collect(Collectors.toMap(
                        message -> message.getConversation().getId(),
                        message -> message
                    ));

        return ConversationPageResponse.from(
            conversations,
            currentUserId,
            unreadCounts,
            profilesByUserId,
            latestMessagesByConversationId
        );
    }

    private Map<Long, ParticipantProfileResponse> loadParticipantProfiles(
        List<AuthUserResponse> participants
    ) {
        Map<Long, ParticipantProfileResponse> profilesByUserId =
            new HashMap<>();

        for (AuthUserResponse participant : participants) {
            profilesByUserId.put(
                participant.id(),
                new ParticipantProfileResponse(
                    participant.id(),
                    normalizeRole(participant.role()),
                    "User #" + participant.id(),
                    null
                )
            );
        }

        Map<String, List<Long>> participantIdsByRole = participants
            .stream()
            .collect(Collectors.groupingBy(
                participant -> normalizeRole(participant.role()),
                Collectors.mapping(
                    AuthUserResponse::id,
                    Collectors.toList()
                )
            ));

        List<Long> workerIds = participantIdsByRole
            .getOrDefault("worker", List.of());

        List<Long> customerIds = participantIdsByRole
            .getOrDefault("customer", List.of());
        List<Long> companyIds = participantIdsByRole
            .getOrDefault("company", List.of());

        List<WorkerProfileResponse> workers = List.of();

        if (!workerIds.isEmpty()) {
            try {
                List<WorkerProfileResponse> response =
                    workerServiceClient.getWorkers(workerIds);
                workers = response == null ? List.of() : response;
            } catch (RestClientException exception) {
                logger.warn(
                    "Worker profiles could not be loaded for user IDs {}",
                    workerIds,
                    exception
                );
            }
        }

        for (WorkerProfileResponse worker : workers) {
            profilesByUserId.put(
                worker.id(),
                new ParticipantProfileResponse(
                    worker.id(),
                    "worker",
                    buildDisplayName(
                        worker.firstName(),
                        worker.lastName(),
                        worker.id()
                    ),
                    worker.avatar()
                )
            );
        }

        CustomerBatchResponse customerBatch =
            new CustomerBatchResponse(List.of(), List.of());

        if (!customerIds.isEmpty()) {
            try {
                CustomerBatchResponse response =
                    customerServiceClient.getCustomers(customerIds);

                if (response != null) {
                    customerBatch = response;
                }
            } catch (RestClientException exception) {
                logger.warn(
                    "Customer profiles could not be loaded for user IDs {}",
                    customerIds,
                    exception
                );
            }
        }

        if (customerBatch != null && customerBatch.customers() != null) {
            for (CustomerProfileResponse customer : customerBatch.customers()) {
                String firstName = customer.personalInfo() == null
                    ? null
                    : customer.personalInfo().firstName();
                String lastName = customer.personalInfo() == null
                    ? null
                    : customer.personalInfo().lastName();
                String photo = customer.personalInfo() == null
                    ? null
                    : customer.personalInfo().photoAdmin();

                profilesByUserId.put(
                    customer.userId(),
                    new ParticipantProfileResponse(
                        customer.userId(),
                        "customer",
                        buildDisplayName(
                            firstName,
                            lastName,
                            customer.userId()
                        ),
                        photo
                    )
                );
            }
        }

        if (!companyIds.isEmpty()) {
            try {
                CompanyBatchResponse companyBatch =
                    companyServiceClient.getCompanies(companyIds);

                if (companyBatch != null && companyBatch.companies() != null) {
                    for (CompanyProfileResponse company : companyBatch.companies()) {
                        profilesByUserId.put(
                            company.userId(),
                            new ParticipantProfileResponse(
                                company.userId(),
                                "company",
                                company.name() == null || company.name().isBlank()
                                    ? "User #" + company.userId()
                                    : company.name().trim(),
                                null
                            )
                        );
                    }
                }
            } catch (RestClientException exception) {
                logger.warn(
                    "Company profiles could not be loaded for user IDs {}",
                    companyIds,
                    exception
                );
            }
        }

        return profilesByUserId;
    }

    private String buildDisplayName(
        String firstName,
        String lastName,
        Long userId
    ) {
        String normalizedFirstName = firstName == null
            ? ""
            : firstName.trim();
        String normalizedLastName = lastName == null
            ? ""
            : lastName.trim();
        String displayName = (
            normalizedFirstName + " " + normalizedLastName
        ).trim();

        return displayName.isEmpty()
            ? "User #" + userId
            : displayName;
    }

    private Conversation findOrInsertConversation(
        Long participantOneId,
        Long participantTwoId,
        String participantPairKey
    ) {
        conversationRepository.insertIfAbsent(
            participantOneId,
            participantTwoId,
            participantPairKey
        );

        return conversationRepository
            .findByParticipantPairKey(participantPairKey)
            .orElseThrow(() -> new IllegalStateException(
                "Conversation was not created or found for participant pair "
                    + participantPairKey
            ));
    }

    private AuthUserResponse loadUser(Long userId) {
        try {
            AuthUserResponse user = authServiceClient.getUser(userId);

            if (user == null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Auth service returned an empty response"
                );
            }

            return user;
        } catch (HttpClientErrorException.NotFound exception) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            );
        } catch (RestClientException exception) {
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Auth service is unavailable"
            );
        }
    }

    private AuthUserResponse loadActiveUser(Long userId) {
        AuthUserResponse user = loadUser(userId);

        if (user.banned()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Banned users cannot use chat"
            );
        }

        return user;
    }

    private void validateCanChat(
        AuthUserResponse currentUser,
        AuthUserResponse recipient
    ) {
        if (currentUser.banned() || recipient.banned()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Banned users cannot use chat"
            );
        }

        String currentRole = normalizeRole(currentUser.role());
        String recipientRole = normalizeRole(recipient.role());

        boolean workerWithCustomer =
            currentRole.equals("worker") && recipientRole.equals("customer")
            || currentRole.equals("customer") && recipientRole.equals("worker");

        boolean workerWithCompany =
            currentRole.equals("worker") && recipientRole.equals("company")
            || currentRole.equals("company") && recipientRole.equals("worker");

        if (!workerWithCustomer && !workerWithCompany) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "This user pair is not allowed to chat"
            );
        }
    }

    private String normalizeRole(String role) {
        return role == null ? "" : role.trim().toLowerCase();
    }

    private void validatePagination(int page, int size) {
        if (page < 0 || size < 1 || size > 50) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "page must be >= 0 and size must be between 1 and 50"
            );
        }
    }
}
