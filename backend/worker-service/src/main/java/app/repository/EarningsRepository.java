package app.repository;

import app.entity.Earnings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface EarningsRepository extends JpaRepository<Earnings, Long> {

    @Query("""
        SELECT MONTH(e.earnedAt), SUM(e.amount)
        FROM Earnings e
        WHERE e.workerId = :workerId
        AND YEAR(e.earnedAt) = :year
        GROUP BY MONTH(e.earnedAt)
        ORDER BY MONTH(e.earnedAt)
    """)
    List<Object[]> getMonthlyEarnings(@Param("workerId") Long workerId, @Param("year") int year);
}