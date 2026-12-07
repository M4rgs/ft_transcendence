package app.repository;

import app.dto.WorkerProfileReview;
import app.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT b FROM Booking b WHERE b.workerId = :workerId")
    List<Booking> findByWorkerId(Long workerId);

    @Query("SELECT b FROM Booking b WHERE b.customerId = :customerId")
    List<Booking> findByCustomerId(Long customerId);

    @Query("SELECT b FROM Booking b WHERE b.companyId = :companyId")
    List<Booking> findByCompanyId(Long companyId);

    List<Booking> findByCompanyIdAndStatusAndProjectIdIsNotNull(Long companyId, String status);


    @Modifying
    @Transactional
    @Query("""
        UPDATE Booking b
        SET b.reviewRating = :rating, b.reviewText = :text, b.reviewedAt = :reviewedAt
        WHERE b.id = :bookingId AND b.customerId = :customerId AND b.status = 'COMPLETED'
          AND b.reviewRating IS NULL AND (b.reviewText IS NULL OR TRIM(b.reviewText) = '')
    """)
    int saveCustomerReview(@Param("bookingId") Long bookingId, @Param("customerId") Long customerId,
                           @Param("rating") Double rating, @Param("text") String text,
                           @Param("reviewedAt") LocalDateTime reviewedAt);

    @Query("""
        SELECT AVG(b.reviewRating)
        FROM Booking b
        WHERE b.workerId = :workerId
        AND b.status = 'COMPLETED'
        AND b.reviewRating IS NOT NULL
    """)
    Double calculateWorkerRating(@Param("workerId") Long workerId);

    @Query("""
        SELECT new app.dto.WorkerProfileReview(b.id, b.service, b.reviewRating, b.reviewText, b.reviewedAt)
        FROM Booking b
        WHERE b.workerId = :workerId AND b.status = 'COMPLETED'
          AND b.reviewRating BETWEEN 1 AND 5
        ORDER BY b.reviewedAt DESC NULLS LAST, b.id DESC
    """)
    List<WorkerProfileReview> findWorkerProfileReviews(@Param("workerId") Long workerId);

    @Query("SELECT b FROM Booking b WHERE (:status IS NULL OR  b.status = :status)")
    Page<Booking> findByFilters(@Param("status") String status, Pageable pageable);

    @Query("SELECT COUNT(b) FROM Booking b WHERE (:status IS NULL OR b.status = :status)")
    Long countByStatus(@Param("status") String status);
     
    @Query("SELECT b FROM Booking b WHERE b.customerId = :userId OR b.companyId = :userId")
    List<Booking> findByCustomerIdOrByCompanyId(Long userId);

    @Query(value = "SELECT pg_advisory_xact_lock(:workerId)", nativeQuery = true)
    Object lockWorker(@Param("workerId") Long workerId);

    boolean existsByWorkerIdAndScheduledAtAndStatusIn(Long workerId,LocalDateTime scheduledAt, List<String> statuses);
}
