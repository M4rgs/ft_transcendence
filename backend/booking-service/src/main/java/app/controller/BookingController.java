package app.controller;

import app.entity.Booking;
import app.dto.BookingRequest;
import app.repository.BookingRepository;
import app.service.JwtService;
import app.client.WorkerClient;
import java.time.LocalDateTime;

import java.time.LocalDate;

import org.springframework.http.ResponseEntity;

import java.util.List;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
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
    private final WorkerClient workerClient;

    public BookingController(BookingRepository bookingRepository, JwtService jwtService, WorkerClient workerClient) {
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.workerClient = workerClient;
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> createBooking(@CookieValue(value = "SESSION", required = false) String token, @RequestBody BookingRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long customerId = Long.parseLong(jwtService.getUserId(token));

        Boolean workerExists = workerClient.checkWorkerExists(req.workerId());

        if (!Boolean.TRUE.equals(workerExists))
            return ResponseEntity.status(404).body("Worker not found");

        Boolean isSlotAvailable = workerClient.checkSlotAvailability(req.workerId(), req.scheduledAt().toLocalDate().toString(), req.scheduledAt().toLocalTime().toString());

        if (!Boolean.TRUE.equals(isSlotAvailable))
            return ResponseEntity.badRequest().body("Selected slot is not available");

        Booking book = new Booking();

        book.setWorkerId(req.workerId());

        book.setCustomerId(customerId);

        book.setScheduledAt(req.scheduledAt());

        book.setCreatedAt(LocalDateTime.now());

        book.setUpdatedAt(LocalDateTime.now());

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

        bookingRepository.save(book);

        return ResponseEntity.ok().body("Booking created successfully");
    }

    @GetMapping("/get/worker")
    public ResponseEntity<?> getBookingByWorker(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Boolean workerExists = workerClient.checkWorkerExists(workerId);

        if (!Boolean.TRUE.equals(workerExists))
            return ResponseEntity.status(404).body("Worker not found");

        List<Booking> bookings = bookingRepository.findByWorkerId(workerId);

        return ResponseEntity.ok(bookings);
    }

}
