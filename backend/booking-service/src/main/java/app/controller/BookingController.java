package app.controller;

import app.dto.BookingRequest;
import app.service.BookingResult;
import app.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/booking")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/create")
    public ResponseEntity<?> createBooking(@CookieValue(value = "SESSION", required = false) String token, @RequestBody BookingRequest req) {
        return toResponse(bookingService.createBooking(token, req));
    }

    @GetMapping("/get/worker")
    public ResponseEntity<?> getBookingByWorker(@CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingService.getBookingsByWorker(token));
    }

    @GetMapping("/get/customer")
    public ResponseEntity<?> getBookingByCustomer(@CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingService.getBookingsByCustomer(token));
    }

    @GetMapping("/get/company")
    public ResponseEntity<?> getBookingByCompany(@CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingService.getBookingsByCompany(token));
    }

    @GetMapping("/getByStatus")
    public ResponseEntity<?> getBookingByStatus(@RequestParam(required = false) String status,@RequestParam(defaultValue = "0") int page,@RequestParam(defaultValue = "50") int size) {
        return toResponse(bookingService.getBookingsByStatus(status, page, size));
    }

    @GetMapping("/getStatistics")
    public ResponseEntity<?> getBookingStatistics() {
        return toResponse(bookingService.getBookingStatistics());
    }

    private ResponseEntity<?> toResponse(BookingResult<?> result) {
        return ResponseEntity.status(result.status()).body(result.body());
    }
}
