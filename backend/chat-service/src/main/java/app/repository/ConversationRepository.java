package app.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import app.model.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    Optional<Conversation> findByParticipantPairKey(String participantPairKey);

    Page<Conversation> findByParticipantOneIdOrParticipantTwoIdOrderByUpdatedAtDesc( Long participantOneId, Long participantTwoId, Pageable pageable);
}