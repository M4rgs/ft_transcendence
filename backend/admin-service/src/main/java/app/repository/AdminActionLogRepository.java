package app.repository;

import app.model.AdminActionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;  

public interface AdminActionLogRepository extends JpaRepository<AdminActionLog, Long> {
    List<AdminActionLog> findByAdminId(Long adminId);
    List<AdminActionLog> findTop10ByOrderByCreatedAtDesc();
}