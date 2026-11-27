package app.repository;

import app.entity.BookingPhotoUpload;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingPhotoUploadRepository extends JpaRepository<BookingPhotoUpload, Long> {

    List<BookingPhotoUpload> findByCustomerIdAndBookingIdIsNull(Long customerId);

    List<BookingPhotoUpload> findByIdInAndCustomerIdAndBookingIdIsNull(List<Long> ids, Long customerId);

    List<BookingPhotoUpload> findByBookingIdOrderById(Long bookingId);

    Optional<BookingPhotoUpload> findByIdAndBookingId(Long id, Long bookingId);
}
