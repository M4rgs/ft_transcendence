package app.repository;

import app.entity.Worker;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

public interface WorkerRepository extends JpaRepository<Worker, Long> {

                Worker findByPhone(String phone);
                List<Worker> findByVerified(String verified);

                @Query("SELECT w FROM Worker w WHERE (:verified IS NULL OR w.verified = :verified)")
                Page<Worker> findByFilters(@Param("verified") String verified, Pageable pageable);

                @Query("SELECT COUNT(w) FROM Worker w WHERE (:verified IS NULL OR w.verified = :verified)")
                long countByVerified(@Param("verified") String verified);

                @Query("SELECT COUNT(w) FROM Worker w")
                long count();

                @Query("SELECT w FROM Worker w WHERE (w.id IN :id)")
                List<Worker> findByIdIn(@Param("id") List<Long> id);

                @Modifying
                @Transactional
                @Query("UPDATE Worker w SET w.completedJobs = w.completedJobs + 1 WHERE w.id = :workerId")
                int incrementCompletedJobs(@Param("workerId") Long workerId);

                @Query("SELECT w FROM Worker w WHERE w.verified = 'VERIFIED' ORDER BY w.rating DESC, w.completedJobs DESC")
                Page<Worker> findTopWorkers(Pageable pageable);
}