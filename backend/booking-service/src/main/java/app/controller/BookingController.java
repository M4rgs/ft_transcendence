
package app.controller;

import app.entity.Booking;
import app.dto.BookingRequest;
import app.repository.BookingRepository;
import app.service.JwtService;
import app.client.BookingClient;
import app.dto.BookingCustomerResponse;
import app.dto.BookingCompanyResponse;
import app.dto.BookingWorkerResponse;
import app.dto.CustomerReplyRequest;
import app.dto.WorkerInfo;
import app.dto.BookingStatics;
import app.dto.CustomerInfo;
import app.dto.WorkerReplyRequest;
import app.entity.BookingPhotoUpload;
import app.repository.BookingPhotoUploadRepository;


import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;


import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/booking")
public class BookingController {

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingClient bookingClient;
    private final BookingPhotoUploadRepository bookingPhotoUploadRepository;

    public BookingController(
            BookingRepository bookingRepository,
            JwtService jwtService,
            BookingClient bookingClient,
            BookingPhotoUploadRepository bookingPhotoUploadRepository) {
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.bookingClient = bookingClient;
        this.bookingPhotoUploadRepository = bookingPhotoUploadRepository;
    }

    private BookingCustomerResponse toCustomerResponse(Booking book) {

        WorkerInfo worker = bookingClient.getWorkerInfo(book.getWorkerId());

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
            book.getPhotos()
        );
    }

    private BookingCompanyResponse toCompanyResponse(Booking book) {

        WorkerInfo worker = bookingClient.getWorkerInfo(book.getWorkerId());

        return new BookingCompanyResponse(
            book.getId(),
            book.getWorkerId(),
            worker,
            book.getSelectedService(),
            book.getProjectId(),
            book.getStatus(),
            book.getScheduledAt(),
            book.getPrice(),
            book.getLocation(),
            book.getDescription(),
            book.getUrgency(),
            book.getAddressType(),
            book.getCurrency(),
            book.getPhotos()
        );
    }

    
    private BookingWorkerResponse toWorkerResponse(Booking book) {
        
        CustomerInfo customer = null;

        if (book.getCustomerId() != null) {
            List<CustomerInfo> customers = bookingClient.getCustomerInfo(
                List.of(book.getCustomerId())
            );

            if (customers != null && !customers.isEmpty()) {
                customer = customers.get(0);
            }
        }

        return new BookingWorkerResponse(
            book.getId(),
            book.getWorkerId(),
            customer,
            book.getProjectId(),
            book.getCompanyId(),
            book.getScheduledAt(),
            book.getScheduledAt().toLocalDate(),
            book.getScheduledAt().toLocalTime(),
            book.getCreatedAt(),
            book.getCompleted_at(),
            book.getAccepted_at(),
            book.getCancelled_at(),
            book.getService(),
            book.getUrgency(),
            book.getSelectedService(),
            book.getDescription(),
            book.getAddressType(),
            book.getLocation(),
            book.getCancellation_reason(),
            book.getPrice(),
            book.getCurrency(),
            book.getStatus(),
            book.getReviewRating(),
            book.getReviewText(),
            book.getReviewTextCustomer(),
            book.getPhotos()
        );
    }


    @PostMapping("/create")
    public ResponseEntity<?> createBooking(
            @CookieValue(value = "SESSION", required = false) String token,
            @RequestBody BookingRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        String role = jwtService.getRole(token);

        if (!"customer".equals(role) && !"company".equals(role))
            return ResponseEntity.status(403).body("Only customers and companies can create bookings");

        if (req == null || req.workerId() == null || req.scheduledAt() == null)
            return ResponseEntity.badRequest().body("Worker and scheduled date are required");

        if ("company".equals(role) && req.projectId() == null)
            return ResponseEntity.badRequest().body("Project ID is required for company bookings");

        if ("customer".equals(role) && req.projectId() != null)
            return ResponseEntity.badRequest().body("Customers cannot provide a project ID");

        Long userId = Long.parseLong(jwtService.getUserId(token));

        List<Long> photoIds = req.photoIds() == null ? List.of() : req.photoIds();
        List<BookingPhotoUpload> photos = List.of();

        if ("customer".equals(role)) {
            if (photoIds.size() > 4 || photoIds.stream().distinct().count() != photoIds.size())
                return ResponseEntity.badRequest().body("Invalid booking photos");

            if (!photoIds.isEmpty()) {
                photos = bookingPhotoUploadRepository
                    .findByIdInAndCustomerIdAndBookingIdIsNull(photoIds, userId);

                if (photos.size() != photoIds.size())
                    return ResponseEntity.badRequest().body("One or more booking photos are invalid");
            }
        } 
        else if (!photoIds.isEmpty()) 
            return ResponseEntity.badRequest().body("Companies cannot upload booking photos");

        Boolean workerExists = bookingClient.checkWorkerExists(req.workerId());

        if (!Boolean.TRUE.equals(workerExists))
            return ResponseEntity.status(404).body("Worker not found");

        Boolean isSlotAvailable = bookingClient.checkSlotAvailability(
            req.workerId(),
            req.scheduledAt().toLocalDate().toString(),
            req.scheduledAt().toLocalTime().toString()
        );

        if (!Boolean.TRUE.equals(isSlotAvailable))
            return ResponseEntity.badRequest().body("Selected slot is not available");

        List<Booking> bookings = bookingRepository.findByCustomerIdOrByCompanyId(userId);

        if (bookings != null && bookings.stream().anyMatch( b -> req.workerId().equals(b.getWorkerId()) && "IN-PROGRESS".equals(b.getStatus())))
            return ResponseEntity.status(403).body("You already booked this worker !");

        Booking book = new Booking();

        book.setWorkerId(req.workerId());

        if ("customer".equals(role))
            book.setCustomerId(userId);

        if ("company".equals(role)) {
            book.setCompanyId(userId);
            book.setProjectId(req.projectId());
        }

        book.setScheduledAt(req.scheduledAt());
        book.setCreatedAt(LocalDateTime.now());
        book.setPrice(req.price());
        book.setService(req.service());
        book.setSelectedService(
            req.selectedService() == null ? req.service() : req.selectedService()
        );
        book.setUrgency(req.urgency());
        book.setDescription(req.description());
        book.setAddressType(req.addressType());
        book.setLocation(req.location());
        book.setStatus("NEW-REQUEST");
        book.setCurrency("MAD");
        book.setCancellation_reason(null);
        book.setReviewRating(null);
        book.setReviewText(null);

        Booking savedBooking = bookingRepository.save(book);

        for (BookingPhotoUpload photo : photos) {
            photo.setBookingId(savedBooking.getId());
            savedBooking.getPhotos().add(
                "/api/booking/" + savedBooking.getId() + "/photos/" + photo.getId()
            );
        }

        if (!photos.isEmpty()) {
            bookingPhotoUploadRepository.saveAll(photos);
            bookingRepository.save(savedBooking);
        }

        return ResponseEntity.ok("Booking created successfully");
    }

    @GetMapping("/get/worker")
    public ResponseEntity<?> getBookingByWorker(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only workers can access these bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Boolean workerExists = bookingClient.checkWorkerExists(workerId);

        if (!Boolean.TRUE.equals(workerExists))
            return ResponseEntity.status(404).body("Worker not found");

        List<Booking> bookings = bookingRepository.findByWorkerId(workerId);

        List<BookingWorkerResponse> response = bookings.stream()
            .map(this::toWorkerResponse)
            .toList();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/get/customer")
    public ResponseEntity<?> getBookingByCustomer(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only customers can access these bookings");

        Long customerId = Long.parseLong(jwtService.getUserId(token));

        List<Booking> bookings = bookingRepository.findByCustomerId(customerId);

        List<BookingCustomerResponse> response = bookings.stream()
            .map(this::toCustomerResponse)
            .toList();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/get/company")
    public ResponseEntity<?> getBookingByCompany(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"company".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only companies can access these bookings");

        Long companyId = Long.parseLong(jwtService.getUserId(token));

        List<Booking> bookings = bookingRepository.findByCompanyId(companyId);

        List<BookingCompanyResponse> response = bookings.stream()
            .map(this::toCompanyResponse)
            .toList();

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/reject")
    public ResponseEntity<String> rejectWorkerBooking(@RequestParam Long id, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only workers can reject bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(id).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        if (!workerId.equals(book.getWorkerId()))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        if (!"NEW-REQUEST".equals(book.getStatus()))
            return ResponseEntity.badRequest().body("Only new requests can be rejected");

        book.setStatus("CANCELLED");
        book.setCancellation_reason("Rejected by worker");
        book.setCancelled_at(LocalDateTime.now());

        bookingRepository.save(book);

        return ResponseEntity.ok("Booking rejected successfully");
    }

    @PatchMapping("/accept")
    public ResponseEntity<String> acceptWorkerBooking(@RequestParam Long id, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only workers can accept bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(id).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        if (!workerId.equals(book.getWorkerId()))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        if (!"NEW-REQUEST".equals(book.getStatus()))
            return ResponseEntity.badRequest().body("Only new requests can be accepted");

        book.setStatus("IN-PROGRESS");
        book.setAccepted_at(LocalDateTime.now());

        bookingRepository.save(book);

        return ResponseEntity.ok("Booking accepted successfully");
    }

    @PatchMapping("/cancelByCustomer")
    public ResponseEntity<String> cancelByCustomer(@RequestParam Long id, @RequestParam(required = false) String reason, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only customers can cancel bookings");

        Long customerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(id).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        if (!customerId.equals(book.getCustomerId()))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        if (!"NEW-REQUEST".equals(book.getStatus()) && !"IN-PROGRESS".equals(book.getStatus()))
            return ResponseEntity.badRequest().body("Booking cannot be cancelled");

        book.setStatus("CANCELLED");
        book.setCancellation_reason(reason == null || reason.isBlank() ? "Cancelled by customer" : reason);
        book.setCancelled_at(LocalDateTime.now());

        bookingRepository.save(book);

        return ResponseEntity.ok("Booking cancelled successfully");
    }

    @PostMapping("/workerReply")
    public ResponseEntity<String> replyByWorker(@RequestBody WorkerReplyRequest req, @CookieValue(value = "SESSION", required = false) String token) {
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only workers can reply to this bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(req.bookingId()).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        if (!workerId.equals(book.getWorkerId()))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        if (book.getReviewTextCustomer() != null)
            return ResponseEntity.status(403).body("customer already replied !");

        if (req.reply().length() > 30)
            return ResponseEntity.status(403).body("reply is too long !");

        book.setReviewTextCustomer(req.reply());

        bookingRepository.save(book);
        
        return ResponseEntity.ok("customer replyed succefully !");


    }

    @PostMapping("/customerReply")
    public ResponseEntity<String> replyByWorker(@RequestBody CustomerReplyRequest req, @CookieValue(value = "SESSION", required = false) String token) {
            
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only customers can reply to this bookings");

        Long customerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(req.bookingId()).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        Long workerId = book.getWorkerId();

        if (!customerId.equals(book.getCustomerId()))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        if (book.getReviewText() != null)
            return ResponseEntity.status(403).body("worker already replied !");

        if (req.reply().length() > 30)
            return ResponseEntity.status(403).body("reply is too long !");

        if (req.rating() < 0 || req.rating() > 5)
            return ResponseEntity.status(403).body("invalid rating!");

        book.setReviewText(req.reply());
        book.setReviewRating(req.rating());

        bookingRepository.save(book);

        updateWorkerRating(workerId);
        
        return ResponseEntity.ok("customer repliedd succefully !");

    }

    @PatchMapping("/complete")
    public ResponseEntity<String> completeBooking(@RequestParam Long id,@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only workers can complete bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Booking book = bookingRepository.findById(id).orElse(null);

        if (book == null)
            return ResponseEntity.status(404).body("Booking not found");

        if (!workerId.equals(book.getWorkerId()))
            return ResponseEntity.status(403).body("You are not authorized to modify this booking");

        if (!"IN-PROGRESS".equals(book.getStatus()))
            return ResponseEntity.badRequest().body("Only in progress can be completed");

        book.setStatus("COMPLETED");
        book.setCompleted_at(LocalDateTime.now());

        bookingRepository.save(book);

        // updateWorkerRating(workerId);

        return ResponseEntity.ok("Booking completed successfully");
    }

    public void updateWorkerRating(Long workerId) {
        try {
            Double rating = bookingRepository.calculateWorkerRating(workerId);
            rating = rating != null ? Math.round(rating * 10.0) / 10.0 : 0.0;
            bookingClient.updateRating(workerId, rating);
        } catch (Exception e) {
            System.err.println("Worker rating update failed: " + e.getMessage());
        }
    }

    @GetMapping("/getByStatus")
    public ResponseEntity<?> getBookingByStatus(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        if (page < 0 || size <= 0)
            return ResponseEntity.badRequest().body("Invalid page or size parameters");

        size = Math.min(size, 100);

        Pageable pageable = PageRequest.of(page, size);

        Page<Booking> result;

        if (status == null || status.isBlank())
            result = bookingRepository.findAll(pageable);
        else
            result = bookingRepository.findByFilters(status, pageable);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/getStatistics")
    public ResponseEntity<?> getBookingStatistics() {

        Long new_request = bookingRepository.countByStatus("NEW-REQUEST");
        Long in_progress = bookingRepository.countByStatus("IN-PROGRESS");
        Long completed = bookingRepository.countByStatus("COMPLETED");
        Long cancelled = bookingRepository.countByStatus("CANCELLED");

        BookingStatics result = new BookingStatics(new_request, in_progress, completed, cancelled);

        return ResponseEntity.ok(result);
    }

}
