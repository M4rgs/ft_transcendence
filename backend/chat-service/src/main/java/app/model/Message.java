package app.model;

import java.time.Instant;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.*;

@Entity
@Table(
    name = "messages",
    indexes = {
        @Index(
            name = "idx_message_conversation_created",
            columnList = "conversation_id, created_at"
        ),
        @Index(
            name = "idx_message_conversation_read",
            columnList = "conversation_id, read_at"
        )
    }
)
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "conversation_id", nullable = false)
    private Conversation conversation;

    @Column(name = "sender_id", nullable = false)
    private Long senderId;

    @Column(name = "content", nullable = false, length = 2000)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private MessageType type;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "read_at")
    private Instant readAt;

    protected Message() {
    }

    public Message(Conversation conversation, Long senderId, String content, MessageType type) 
    {
        this.conversation = conversation;
        this.senderId = senderId;
        this.content = content;
        this.type = type;
    }
    
    public Long getId() {
        return id;
    }

    public Conversation getConversation() {
        return conversation;
    }

    public Long getSenderId() {
        return senderId;
    }

    public String getContent() {
        return content;
    }

    public MessageType getType() {
        return type;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getReadAt() {
        return readAt;
    }
    public void markAsRead() {
        if (readAt == null) {
            readAt = Instant.now();
        }
    }
}