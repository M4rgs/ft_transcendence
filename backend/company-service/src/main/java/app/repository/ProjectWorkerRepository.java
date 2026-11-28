package app.repository;

import app.entity.ProjectWorker;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface ProjectWorkerRepository extends JpaRepository<ProjectWorker, Long> {
    boolean existsByProjectIdAndWorkerId(Long projectId, Long workerId);
    List<ProjectWorker> findByProjectIdAndCompanyIdOrderByHiredAtDesc(Long projectId, Long companyId);
    Optional<ProjectWorker> findByProjectIdAndWorkerIdAndCompanyId(Long projectId, Long workerId, Long companyId);
    long deleteByProjectIdAndCompanyId(Long projectId, Long companyId);

    @Query("select count(distinct pw.workerId) from ProjectWorker pw where pw.companyId = :companyId")
    long countDistinctWorkersByCompanyId(Long companyId);
}
