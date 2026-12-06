package app.service;

import app.entity.Booking;
import app.client.BookingClient;
import app.repository.BookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;


@Service
public class BookingLifecycleService {

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingClient bookingClient;

    public BookingLifecycleService(
        JwtService jwtService,
        BookingRepository bookingRepository,
        BookingClient bookingClient
    ) {
        
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.bookingClient = bookingClient;
    }

    @Transactional
    public BookingResult<String> reject(String token, Long id) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only workers can reject bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findByIdForUpdate(id).orElse(null);

        if (booking == null)
            return BookingResult.notFound("Booking not found");

        if (!workerId.equals(booking.getWorkerId()))
            return BookingResult.forbidden("You are not authorized to modify this booking");

        if (!"NEW-REQUEST".equals(booking.getStatus()))
            return BookingResult.badRequest("Only new requests can be rejected");

        booking.setStatus("CANCELLED");
        booking.setCancellation_reason("Rejected by worker");
        booking.setCancelled_at(LocalDateTime.now());
        bookingRepository.save(booking);
        updateWorkerReliability(workerId);

        return BookingResult.ok("Booking rejected successfully");
    }

    @Transactional
    public BookingResult<String> accept(String token, Long id) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only workers can accept bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findByIdForUpdate(id).orElse(null);

        if (booking == null)
            return BookingResult.notFound("Booking not found");
        if (!workerId.equals(booking.getWorkerId()))
            return BookingResult.forbidden("You are not authorized to modify this booking");
        if (!"NEW-REQUEST".equals(booking.getStatus()))
            return BookingResult.badRequest("Only new requests can be accepted");

        booking.setStatus("IN-PROGRESS");
        booking.setAccepted_at(LocalDateTime.now());
        bookingRepository.save(booking);

        return BookingResult.ok("Booking accepted successfully");
    }

    @Transactional
    public BookingResult<String> cancelByCustomer(String token, Long id, String reason) {
        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only customers can cancel bookings");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findByIdForUpdate(id).orElse(null);

        if (booking == null)
            return BookingResult.notFound("Booking not found");
        
        if (!customerId.equals(booking.getCustomerId()))
            return BookingResult.forbidden("You are not authorized to modify this booking");
        
        if (!"NEW-REQUEST".equals(booking.getStatus()) && !"IN-PROGRESS".equals(booking.getStatus()))
            return BookingResult.badRequest("Booking cannot be cancelled");
      
        String cancellationReason = reason == null ? "" : reason.strip();
        if (cancellationReason.length() > 255)
            return BookingResult.badRequest("Cancellation reason must be 255 characters or fewer");

        booking.setStatus("CANCELLED");
        booking.setCancellation_reason(cancellationReason.isEmpty() ? "Cancelled by customer" : cancellationReason);
        booking.setCancelled_at(LocalDateTime.now());
        bookingRepository.save(booking);
        updateWorkerReliability(booking.getWorkerId());

        return BookingResult.ok("Booking cancelled successfully");
    }

    @Transactional
    public BookingResult<String> cancelByCompany(String token, Long id, String reason) {
        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"company".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only companies can cancel company bookings");

        Long companyId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findByIdForUpdate(id).orElse(null);
        if (booking == null || !companyId.equals(booking.getCompanyId()))
            return BookingResult.notFound("Booking not found");

        if ("CANCELLED".equals(booking.getStatus()) && booking.wasCancelledByCompany())
            return BookingResult.ok("Booking cancelled successfully");

        if (!"NEW-REQUEST".equals(booking.getStatus()) && !"IN-PROGRESS".equals(booking.getStatus()))
            return BookingResult.of(HttpStatus.CONFLICT, "Only pending or accepted bookings can be cancelled.");

        if (reason == null || (reason != null && reason.length() > 255))
            return BookingResult.badRequest("Enter a cancellation reason of up to 255 characters.");

        booking.setStatus("CANCELLED");
        booking.setCancellation_reason(reason);
        booking.setCancelled_at(LocalDateTime.now());
        booking.markCancelledByCompany();
        bookingRepository.save(booking);

        return BookingResult.ok("Booking cancelled successfully");
    }

    @Transactional
    public BookingResult<String> complete(String token, Long id) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only workers can complete bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findByIdForUpdate(id).orElse(null);

        if (booking == null)
            return BookingResult.notFound("Booking not found");

        if (!workerId.equals(booking.getWorkerId()))
            return BookingResult.forbidden("You are not authorized to modify this booking");

        if (!"IN-PROGRESS".equals(booking.getStatus()))
            return BookingResult.badRequest("Only in progress can be completed");

        booking.setStatus("COMPLETED");
        booking.setCompleted_at(LocalDateTime.now());
        bookingRepository.save(booking);
        bookingClient.addWorkerEarnings(workerId, booking.getPrice());
        updateWorkerReliability(workerId);

        return BookingResult.ok("Booking completed successfully");
    }

    private void updateWorkerReliability(Long workerId) {
        List<String> bookingStatuses = bookingRepository.findByWorkerId(workerId)
            .stream()
            .filter(booking -> !booking.wasCancelledByCompany())
            .map(Booking::getStatus)
            .toList();
        bookingClient.updateWorkerReliability(workerId, bookingStatuses);
    }
}
