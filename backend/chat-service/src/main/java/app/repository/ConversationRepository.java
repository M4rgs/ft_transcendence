package app.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import app.model.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    Optional<Conversation> findByParticipantPairKey(String participantPairKey);

    @Modifying
    @Query(value = """
        INSERT INTO conversations (
            participant_one_id,
            participant_two_id,
            participant_pair_key,
            created_at,
            updated_at
        )
        VALUES (
            :participantOneId,
            :participantTwoId,
            :participantPairKey,
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
        )
        ON CONFLICT (participant_pair_key) DO NOTHING
        """, nativeQuery = true)
    int insertIfAbsent(
        @Param("participantOneId") Long participantOneId,
        @Param("participantTwoId") Long participantTwoId,
        @Param("participantPairKey") String participantPairKey
    );

    Page<Conversation> findByParticipantOneIdOrParticipantTwoIdOrderByUpdatedAtDesc( Long participantOneId, Long participantTwoId, Pageable pageable);
}
