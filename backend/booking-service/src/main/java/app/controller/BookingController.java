package app.controller;

import app.entity.Booking;
import app.dto.BookingRequest;
import app.repository.BookingRepository;
import app.service.JwtService;
import app.client.BookingClient;
import java.time.LocalDateTime;

import java.time.LocalDate;

import org.springframework.http.ResponseEntity;

import java.util.List;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/booking")
public class BookingController{

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingClient bookingClient;

    public BookingController(BookingRepository bookingRepository, JwtService jwtService, BookingClient bookingClient) {
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.bookingClient = bookingClient;
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> createBooking(@CookieValue(value = "SESSION", required = false) String token, @RequestBody BookingRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long customerId = Long.parseLong(jwtService.getUserId(token));

        Boolean workerExists = bookingClient.checkWorkerExists(req.workerId());

        if (!Boolean.TRUE.equals(workerExists))
            return ResponseEntity.status(404).body("Worker not found");

        Boolean isSlotAvailable = bookingClient.checkSlotAvailability(req.workerId(), req.scheduledAt().toLocalDate().toString(), req.scheduledAt().toLocalTime().toString());

        if (!Boolean.TRUE.equals(isSlotAvailable))
            return ResponseEntity.badRequest().body("Selected slot is not available");

        Booking book = new Booking();

        book.setWorkerId(req.workerId());

        book.setCustomerId(customerId);

        book.setScheduledAt(req.scheduledAt());

        book.setCreatedAt(LocalDateTime.now());


        // double price = "Urgent".equals(req.urgency()) && worker.getEmergencyPrice() > 0
        // ? worker.getEmergencyPrice()
        // : worker.getMinimumRate(); later add this

        book.setPrice(req.price());
        
        book.setService(req.service());

        book.setUrgency(req.urgency());

        book.setDescription(req.description());

        book.setAddressType(req.addressType());

        book.setPrice(req.price());

        book.setLocation(req.location());

        book.setStatus("NEW-REQUEST");

        book.setCurrency("MAD");

        book.setCancellation_reason(null);
        book.setReviewRating(0.0);
        book.setReviewText(null);

        bookingRepository.save(book);

        return ResponseEntity.ok().body("Booking created successfully");
    }

    @GetMapping("/get/worker")
    public ResponseEntity<?> getBookingByWorker(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Boolean workerExists = bookingClient.checkWorkerExists(workerId);

        if (!Boolean.TRUE.equals(workerExists))
            return ResponseEntity.status(404).body("Worker not found");

        List<Booking> bookings = bookingRepository.findByWorkerId(workerId);

        return ResponseEntity.ok(bookings);
    }

    private boolean isValidTransition(String current, String next) {
        return switch (current) {
            case "NEW-REQUEST" -> List.of("ACCEPTED", "CANCELLED").contains(next);
            case "ACCEPTED" -> List.of("IN-PROGRESS", "CANCELLED", "NO-SHOW").contains(next);
            case "IN-PROGRESS" -> "COMPLETION-PENDING".equals(next); // w7da b7alha khas tkon end customer fiha completed
            default -> false;
        };
    }

    @PatchMapping("/setStatus/{id}")
    public ResponseEntity<?> setBookingStatus( @PathVariable Long id, @RequestParam String status, @CookieValue(value = "SESSION", required = false) String token) {
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(id).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        if (!book.getWorkerId().equals(workerId))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        List<String> allowedStatuses = List.of("ACCEPTED","IN-PROGRESS","COMPLETED","CANCELLED","NO-SHOW");

        if (!allowedStatuses.contains(status))
            return ResponseEntity.badRequest().body("Invalid booking status");

        if (!isValidTransition(book.getStatus(), status))
            return ResponseEntity.badRequest().body("Invalid status transition");

        book.setStatus(status);

        if ("COMPLETED".equals(status)) {
            bookingClient.addWorkerEarnings(book.getWorkerId(), book.getPrice());
        }

        bookingRepository.save(book);

        return ResponseEntity.ok("Booking status changed successfully");
    }

}
