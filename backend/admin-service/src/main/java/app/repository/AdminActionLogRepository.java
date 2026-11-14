package app.repository;

import app.model.AdminActionLog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminActionLogRepository extends JpaRepository<AdminActionLog, Long> {

    Page<AdminActionLog> findByAction(
        String action,
        Pageable pageable
    );

    Page<AdminActionLog> findByTargetTypeIgnoreCase(
        String targetType,
        Pageable pageable
    );

    Page<AdminActionLog> findByActionAndTargetTypeIgnoreCase(
        String action,
        String targetType,
        Pageable pageable
    );
}