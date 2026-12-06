package app.service;

import app.dto.CustomerReplyRequest;
import app.dto.WorkerReplyRequest;
import app.entity.Booking;
import app.repository.BookingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class BookingReplyService {

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingRatingService bookingRatingService;

    public BookingReplyService(
            JwtService jwtService,
            BookingRepository bookingRepository,
            BookingRatingService bookingRatingService) {
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.bookingRatingService = bookingRatingService;
    }

    public BookingResult<?> getWorkerProfileReviews(String token, Long workerId) {
        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");
        if (!"customer".equalsIgnoreCase(jwtService.getRole(token)))
            return BookingResult.forbidden("Customer access required");

        return BookingResult.ok(bookingRepository.findWorkerProfileReviews(workerId));
    }

    public BookingResult<String> replyByWorker(
            String token,
            WorkerReplyRequest req) {
        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");
        if (!"worker".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only workers can reply to this bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findById(req.bookingId()).orElse(null);

        if (booking == null)
            return BookingResult.notFound("Booking not found");
        if (!workerId.equals(booking.getWorkerId()))
            return BookingResult.forbidden("You are not authorized to modify this booking");
        if (booking.getReviewTextCustomer() != null)
            return BookingResult.forbidden("customer already replied !");
        if (req.reply().length() > 30)
            return BookingResult.forbidden("reply is too long !");

        booking.setReviewTextCustomer(req.reply());
        bookingRepository.save(booking);

        return BookingResult.ok("customer replyed succefully !");
    }

    public BookingResult<String> replyByCustomer(String token, CustomerReplyRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only customers can reply to this bookings");

        if (req.bookingId() == null || req.bookingId() <= 0)
            return BookingResult.badRequest("Booking ID is required");
        Double rating = req.rating();
        if (rating == null || !Double.isFinite(rating) || rating < 1 || rating > 5 || rating != Math.rint(rating))
            return BookingResult.badRequest("Choose a rating from 1 to 5 stars");
        String reviewText = req.reply() == null ? "" : req.reply().strip();
        if (reviewText.isEmpty() || reviewText.length() > 250)
            return BookingResult.badRequest("Write a review between 1 and 250 characters");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        Booking booking = bookingRepository.findById(req.bookingId()).orElse(null);
        if (booking == null)
            return BookingResult.notFound("Booking not found");
        if (!customerId.equals(booking.getCustomerId()))
            return BookingResult.forbidden("You are not authorized to review this booking");
        if (!"COMPLETED".equals(booking.getStatus()))
            return BookingResult.of(HttpStatus.CONFLICT, "The booking must be completed before you can review it");

        if (bookingRepository.saveCustomerReview(booking.getId(), customerId, rating, reviewText, LocalDateTime.now()) == 0)
            return BookingResult.of(HttpStatus.CONFLICT, "A review has already been submitted for this booking");

        bookingRatingService.updateWorkerRating(booking.getWorkerId());
        return BookingResult.ok("Review submitted");
    }
}
