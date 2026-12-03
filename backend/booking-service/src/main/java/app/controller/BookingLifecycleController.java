package app.controller;

import app.service.BookingLifecycleService;
import app.service.BookingResult;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

import app.dto.CancelBookingReason;

@RestController
@RequestMapping("/api/booking")
public class BookingLifecycleController {

    private final BookingLifecycleService bookingLifecycleService;

    public BookingLifecycleController( BookingLifecycleService bookingLifecycleService) {

        this.bookingLifecycleService = bookingLifecycleService;
    }

    @PatchMapping("/reject")
    public ResponseEntity<String> rejectWorkerBooking(@RequestParam Long id, @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingLifecycleService.reject(token, id));
    }

    @PatchMapping("/accept")
    public ResponseEntity<String> acceptWorkerBooking(@RequestParam Long id, @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingLifecycleService.accept(token, id));
    }

    @PatchMapping("/cancelByCustomer")
    public ResponseEntity<String> cancelByCustomer(@RequestParam Long id , @RequestBody CancelBookingReason rquest, @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingLifecycleService.cancelByCustomer(token, id, rquest));
    }

    @PatchMapping("/complete")
    public ResponseEntity<String> completeBooking(@RequestParam Long id, @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingLifecycleService.complete(token, id));
    }

    private ResponseEntity<String> toResponse(BookingResult<String> result) {
        return ResponseEntity.status(result.status()).body(result.body());
    }
}
