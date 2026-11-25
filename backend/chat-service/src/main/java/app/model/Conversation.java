package app.model;

import java.time.Instant;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.*;

@Entity
@Table(name = "conversations",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_conversation_participant_pair",
            columnNames = "participant_pair_key"
        )
    },
    indexes = {
        @Index(
            name = "idx_conversation_participant_one",
            columnList = "participant_one_id"
        ),
        @Index(
            name = "idx_conversation_participant_two",
            columnList = "participant_two_id"
        )
    }
)
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "participant_one_id", nullable = false)
    private Long participantOneId;

    @Column(name = "participant_two_id", nullable = false)
    private Long participantTwoId;

    @Column(
        name = "participant_pair_key",
        nullable = false,
        unique = true
    )
    private String participantPairKey;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Conversation() {
    }

    public Conversation(
        Long participantOneId,
        Long participantTwoId,
        String participantPairKey
    ) {
        this.participantOneId = participantOneId;
        this.participantTwoId = participantTwoId;
        this.participantPairKey = participantPairKey;
    }

    public Long getId() {
        return id;
    }

    public Long getParticipantOneId() {
        return participantOneId;
    }

    public Long getParticipantTwoId() {
        return participantTwoId;
    }

    public String getParticipantPairKey() {
        return participantPairKey;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void touch() {
        updatedAt = Instant.now();
    }
}
