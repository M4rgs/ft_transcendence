package app.service;

import app.dto.CustomerReplyRequest;
import app.dto.WorkerReplyRequest;
import app.entity.Booking;
import app.repository.BookingRepository;
import org.springframework.stereotype.Service;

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

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        
        Booking booking = bookingRepository.findById(req.bookingId()).orElse(null);

        if (booking == null)
            return BookingResult.notFound("Booking not found");
        if (!customerId.equals(booking.getCustomerId()))
            return BookingResult.forbidden("You are not authorized to modify this booking");
        if (booking.getReviewText() != null)
            return BookingResult.forbidden("worker already replied !");
        if (req.reply().length() > 30)
            return BookingResult.forbidden("reply is too long !");
        if (req.rating() < 0 || req.rating() > 5)
            return BookingResult.forbidden("invalid rating!");

        booking.setReviewText(req.reply());
        booking.setReviewRating(req.rating());
        bookingRepository.save(booking);
        bookingRatingService.updateWorkerRating(booking.getWorkerId());

        return BookingResult.ok("customer repliedd succefully !");
    }
}
