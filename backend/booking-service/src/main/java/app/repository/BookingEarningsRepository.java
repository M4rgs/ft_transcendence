package app.repository;

import app.entity.Booking;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface BookingEarningsRepository extends JpaRepository<Booking, Long> {

    @Query("""
        SELECT MONTH(e.completed_at), COALESCE(SUM(e.price), 0)
        FROM Booking e
        WHERE YEAR(e.completed_at) = :year
        AND e.status = 'COMPLETED'
        GROUP BY MONTH(e.completed_at)
        ORDER BY MONTH(e.completed_at)
    """)
    List<Object[]> getMonthlyEarnings(@Param("year") int year);

    long countByStatus(String status);

    long countByCreatedAtGreaterThanEqualAndCreatedAtLessThan( LocalDateTime start, LocalDateTime end);

    @Query("""
        SELECT SUM(b.price)
        FROM Booking b
        WHERE b.status = 'COMPLETED'
    """)
    BigDecimal getCompletedRevenue();
}