package app.controller;

import app.dto.BookingRequest;
import app.service.BookingResult;
import app.service.BookingService;
import app.service.BookingEarningsService;
import app.service.BookingStatisticsService;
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
    private final BookingEarningsService bookingEarningsService;
    private final BookingStatisticsService bookingStatisticsService;

        return new BookingCustomerResponse(
            book.getId(),
            book.getWorkerId(),
            worker,
            book.getSelectedService(),
            book.getStatus(),
            book.getScheduledAt(),
            book.getPrice(),
            book.getLocation(),
            book.getDescription(),
            book.getUrgency(),
            book.getAddressType(),
            book.getCurrency(),
            book.getPhotos(),

            book.getCreatedAt(),
            book.getAccepted_at(),
            book.getCompleted_at(),
            book.getCancelled_at(),
            book.getCancellation_reason()
        );
    public BookingController(BookingService bookingService, BookingStatisticsService bookingStatisticsService, BookingEarningsService bookingEarningsService) {
        this.bookingService = bookingService;
        this.bookingEarningsService = bookingEarningsService;
        this.bookingStatisticsService = bookingStatisticsService;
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
    public ResponseEntity<?> getBookingByStatus(@RequestParam(required = false) String status, @RequestParam(defaultValue = "0") int page,@RequestParam(defaultValue = "50") int size) {
        return toResponse(bookingService.getBookingsByStatus(status, page, size));
    }

    @GetMapping("/getStatistics")
    public ResponseEntity<?> getBookingStatistics() {
        return toResponse(bookingService.getBookingStatistics());
    }

    @GetMapping("/admin/monthly-revenue")
    public ResponseEntity<?> getBookingsEarnings (@RequestParam(defaultValue = "2026") int year) {
        return ResponseEntity.ok(bookingEarningsService.getYearlyEarnings(year));
    }

    @GetMapping("/admin/statistics")
    public ResponseEntity<?> getBookingStatisticss() {
        return ResponseEntity.ok(bookingStatisticsService.getBookingStatisticssGlobal());
    }

    private ResponseEntity<?> toResponse(BookingResult<?> result) {
        return ResponseEntity.status(result.status()).body(result.body());
    }
}
