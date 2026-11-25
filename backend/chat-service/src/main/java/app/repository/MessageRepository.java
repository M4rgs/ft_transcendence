package app.repository;

import java.time.Instant;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import app.model.Message;

public interface MessageRepository
    extends JpaRepository<Message, Long> {

    Page<Message> findByConversationIdOrderByCreatedAtDesc(Long conversationId, Pageable pageable);

    long countByConversationIdAndSenderIdNotAndReadAtIsNull(Long conversationId, Long currentUserId);

    @Query("""
        select message.conversation.id, count(message)
        from Message message
        where message.conversation.id in :conversationIds
          and message.senderId <> :currentUserId
          and message.readAt is null
        group by message.conversation.id
        """)
    List<Object[]> countUnreadByConversationIds(
        @Param("conversationIds") List<Long> conversationIds,
        @Param("currentUserId") Long currentUserId
    );

    @Query("""
        select message
        from Message message
        where message.id in (
            select max(latestMessage.id)
            from Message latestMessage
            where latestMessage.conversation.id in :conversationIds
            group by latestMessage.conversation.id
        )
        """)
    List<Message> findLatestByConversationIds(
        @Param("conversationIds") List<Long> conversationIds
    );

    @Modifying
    @Query("""
        update Message message
        set message.readAt = :readAt
        where message.conversation.id = :conversationId
          and message.senderId <> :currentUserId
          and message.readAt is null
        """)
    int markReceivedMessagesAsRead(
        @Param("conversationId") Long conversationId,
        @Param("currentUserId") Long currentUserId,
        @Param("readAt") Instant readAt
    );
}
