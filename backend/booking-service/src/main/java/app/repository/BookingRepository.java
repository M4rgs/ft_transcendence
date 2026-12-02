package app.repository;

import app.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b WHERE b.workerId = :workerId")
    List<Booking> findByWorkerId(Long workerId);

    @Query("SELECT b FROM Booking b WHERE b.customerId = :customerId")
    List<Booking> findByCustomerId(Long customerId);

    @Query("SELECT b FROM Booking b WHERE b.companyId = :companyId")
    List<Booking> findByCompanyId(Long companyId);


    @Query("""
        SELECT AVG(b.reviewRating)
        FROM Booking b
        WHERE b.workerId = :workerId
        AND b.status = 'COMPLETED'
        AND b.reviewRating IS NOT NULL
    """)
    Double calculateWorkerRating(@Param("workerId") Long workerId);

    @Query("SELECT b FROM Booking b WHERE (:status IS NULL OR  b.status = :status)")
    Page<Booking> findByFilters(@Param("status") String status, Pageable pageable);

    @Query("SELECT COUNT(b) FROM Booking b WHERE (:status IS NULL OR b.status = :status)")
    Long countByStatus(@Param("status") String status);
     
    @Query("SELECT b FROM Booking b WHERE b.customerId = :userId OR b.companyId = :userId")
    List<Booking> findByCustomerIdOrByCompanyId(Long userId);
}