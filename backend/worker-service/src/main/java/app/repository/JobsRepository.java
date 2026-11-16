
package app.repository;

import app.entity.Jobs;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface JobsRepository extends JpaRepository<Jobs, Long> {

    @Query("""
        SELECT MONTH(e.createdAt), e.jobStatus, COUNT(e)
        FROM Jobs e
        WHERE e.workerId = :workerId
        AND YEAR(e.createdAt) = :year
        GROUP BY MONTH(e.createdAt), e.jobStatus
        ORDER BY MONTH(e.createdAt)
    """)

    List<Object[]> getMonthlyJobs(@Param("workerId") Long workerId, @Param("year") int year);

    @Query("SELECT j FROM Jobs j WHERE j.workerId = :workerId")
    List<Jobs> getAllJobs(@Param("workerId") Long workerId);
}
