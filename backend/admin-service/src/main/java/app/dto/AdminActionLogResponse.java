package app.dto;

import java.time.LocalDateTime;

import app.model.AdminActionLog;

public record AdminActionLogResponse(Long id,
    Long adminId,
    String action,
    String targetType,
    Long targetId,
    String reason,
    LocalDateTime createdAt)
{
    public static AdminActionLogResponse from(AdminActionLog log) {
        return new AdminActionLogResponse(
            log.getId(),
            log.getAdminId(),
            log.getAction(),
            log.getTargetType(),
            log.getTargetId(),
            log.getReason(),
            log.getCreatedAt()
        );
    }
}
