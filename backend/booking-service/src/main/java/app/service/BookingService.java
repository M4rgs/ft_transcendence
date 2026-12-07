package app.service;

import app.client.BookingClient;
import app.dto.AdminBookingView;
import app.dto.BookingRequest;
import app.dto.CompletedBookingCost;
import app.dto.BookingStatics;
import app.entity.Booking;
import app.entity.BookingPhotoUpload;
import app.repository.BookingPhotoUploadRepository;
import app.repository.BookingRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Objects;
import java.util.function.Function;

@Service
public class BookingService {

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingPhotoUploadRepository bookingPhotoUploadRepository;
    private final BookingClient bookingClient;
    private final BookingMapper bookingMapper;

    public BookingService(JwtService jwtService,BookingRepository bookingRepository,BookingPhotoUploadRepository bookingPhotoUploadRepository,BookingClient bookingClient,BookingMapper bookingMapper) {

        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.bookingPhotoUploadRepository = bookingPhotoUploadRepository;
        this.bookingClient = bookingClient;
        this.bookingMapper = bookingMapper;
    }

    @Transactional
    public BookingResult<?> createBooking(String token, BookingRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        String role = jwtService.getRole(token);

        if (!"customer".equals(role) && !"company".equals(role))
            return BookingResult.forbidden("Only customers and companies can create bookings");

        if (req == null || req.workerId() == null || req.scheduledAt() == null)
            return BookingResult.badRequest("Worker and scheduled date are required");

        if ("company".equals(role) && req.projectId() == null)
            return BookingResult.badRequest("Project ID is required for company bookings");

        if ("customer".equals(role) && req.projectId() != null)
            return BookingResult.badRequest("Customers cannot provide a project ID");

        if ("company".equals(role)) {
            BookingClient.CompanyProject project;
            try {
                project = bookingClient.getCompanyProject(req.projectId(), token);
            } catch (ResponseStatusException exception) {
                return BookingResult.of(HttpStatus.SERVICE_UNAVAILABLE, exception.getReason());
            }
            if (project == null)
                return BookingResult.notFound("Project not found.");
            if (project.archivedAt() != null || "COMPLETED".equals(project.status()))
                return BookingResult.of(HttpStatus.CONFLICT, "Archived or completed projects cannot receive new bookings.");
        }

        Long userId = Long.parseLong(jwtService.getUserId(token));
        List<Long> photoIds = req.photoIds() == null ? List.of() : req.photoIds();
        List<BookingPhotoUpload> photos = List.of();

        if ("customer".equals(role)) {
            if (photoIds.size() > 4 || photoIds.stream().distinct().count() != photoIds.size())
                return BookingResult.badRequest("Invalid booking photos");

            if (!photoIds.isEmpty()) {
                photos = bookingPhotoUploadRepository
                    .findByIdInAndCustomerIdAndBookingIdIsNull(photoIds, userId);

                if (photos.size() != photoIds.size())
                    return BookingResult.badRequest("One or more booking photos are invalid");
            }
        } 

        else if (!photoIds.isEmpty())
            return BookingResult.badRequest("Companies cannot upload booking photos");

        if (!Boolean.TRUE.equals(bookingClient.checkWorkerExists(req.workerId())))
            return BookingResult.notFound("Worker not found");

        bookingRepository.lockWorker(req.workerId());

        if (bookingRepository.existsByWorkerIdAndScheduledAtAndStatusIn(req.workerId(),req.scheduledAt(),List.of("NEW-REQUEST", "IN-PROGRESS")))
            return BookingResult.of(HttpStatus.CONFLICT, "This time slot is already booked.");

        if (!Boolean.TRUE.equals(bookingClient.checkSlotAvailability(
                req.workerId(),
                req.scheduledAt().toLocalDate().toString(),
                req.scheduledAt().toLocalTime().toString())))
            return BookingResult.badRequest("Selected slot is not available");

        List<Booking> bookings = bookingRepository.findByCustomerIdOrByCompanyId(userId);

        if (bookings != null && bookings.stream().anyMatch(booking -> {
            
            if (!req.workerId().equals(booking.getWorkerId()) || !"IN-PROGRESS".equals(booking.getStatus()))
                return false;

            if ("customer".equals(role))
                return true;

            return req.projectId().equals(booking.getProjectId());
        }))
            return BookingResult.forbidden("You already have an in-progress booking with this worker in this project!");

        Booking booking = new Booking();
        booking.setWorkerId(req.workerId());

        if ("customer".equals(role))
            booking.setCustomerId(userId);

        if ("company".equals(role)) {
            booking.setCompanyId(userId);
            booking.setProjectId(req.projectId());
        }
        
        if (req.description() == null || (req.description() != null && (req.description().length() < 20 || req.description().length() > 200)))
            return BookingResult.forbidden("invalid description");

        booking.setScheduledAt(req.scheduledAt());
        booking.setCreatedAt(LocalDateTime.now());
        booking.setPrice(req.price());
        booking.setService(req.service());
        booking.setSelectedService(req.selectedService() == null ? req.service() : req.selectedService());
        booking.setUrgency(req.urgency());
        booking.setDescription(req.description());
        booking.setAddressType(req.addressType());
        booking.setLocation(req.location());
        booking.setStatus("NEW-REQUEST");
        booking.setCurrency("MAD");
        booking.setCancellation_reason(null);
        booking.setReviewRating(null);
        booking.setReviewText(null);

        Booking savedBooking = bookingRepository.save(booking);

        for (BookingPhotoUpload photo : photos) {
            photo.setBookingId(savedBooking.getId());
            savedBooking.getPhotos().add("/api/booking/" + savedBooking.getId() + "/photos/" + photo.getId());
        }

        if (!photos.isEmpty()) {
            bookingPhotoUploadRepository.saveAll(photos);
            bookingRepository.save(savedBooking);
        }

        return BookingResult.ok("Booking created successfully");
    }

    public BookingResult<?> getBookingsByWorker(String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"worker".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only workers can access these bookings");

        Long workerId = Long.parseLong(jwtService.getUserId(token));
        if (!Boolean.TRUE.equals(bookingClient.checkWorkerExists(workerId)))
            return BookingResult.notFound("Worker not found");

        List<Booking> bookings = bookingRepository.findByWorkerId(workerId);
        var companyNames = bookingClient.getCompanyNames(bookingIds(bookings, Booking::getCompanyId));
        return BookingResult.ok(bookings.stream()
            .map(booking -> bookingMapper.toWorkerResponse(booking,
                    booking.getCompanyId() == null ? null : companyNames.get(booking.getCompanyId())))
            .toList());
    }

    public BookingResult<?> getBookingsByCustomer(String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only customers can access these bookings");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        List<Booking> bookings = bookingRepository.findByCustomerId(customerId);

        return BookingResult.ok(bookings.stream()
            .map(bookingMapper::toCustomerResponse)
            .toList());
    }

    public BookingResult<?> getBookingsByCompany(String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"company".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only companies can access these bookings");

        Long companyId = Long.parseLong(jwtService.getUserId(token));
        List<Booking> bookings = bookingRepository.findByCompanyId(companyId);

        return BookingResult.ok(bookings.stream()
            .map(bookingMapper::toCompanyResponse)
            .toList());
    }

    public BookingResult<?> getCompletedCompanyBookingCosts(String token) {
        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");
        if (!"company".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only companies can access these booking costs");

        Long companyId = Long.parseLong(jwtService.getUserId(token));
        var costs = bookingRepository.findByCompanyIdAndStatusAndProjectIdIsNotNull(companyId, "COMPLETED")
                .stream()
                .filter(booking -> booking.getCurrency() == null || "MAD".equals(booking.getCurrency()))
                .filter(booking -> booking.getPrice() != null && Double.isFinite(booking.getPrice())
                        && booking.getPrice() > 0)
                .map(booking -> {
                    var completedAt = booking.getCompleted_at() != null
                            ? booking.getCompleted_at() : booking.getScheduledAt();
                    return new CompletedBookingCost(booking.getProjectId(),
                            BigDecimal.valueOf(booking.getPrice()).setScale(2, RoundingMode.HALF_UP),
                            completedAt == null ? null : completedAt.toLocalDate());
                }).toList();
        return BookingResult.ok(costs);
    }

    public BookingResult<?> getBookingsByStatus(String status, int page, int size) {

        if (page < 0 || size <= 0)
            return BookingResult.badRequest("Invalid page or size parameters");

        Pageable pageable = PageRequest.of(page, Math.min(size, 100));

        Page<Booking> result = status == null || status.isBlank() ? bookingRepository.findAll(pageable) : bookingRepository.findByFilters(status, pageable);

        var companyNames = bookingClient.getCompanyNames(bookingIds(result.getContent(), Booking::getCompanyId));
        var customerNames = bookingClient.getCustomerNames(bookingIds(result.getContent(), Booking::getCustomerId));
        var workerNames = bookingClient.getWorkerNames(bookingIds(result.getContent(), Booking::getWorkerId));
        return BookingResult.ok(result.map(booking -> new AdminBookingView(booking,
                booking.getCustomerId() == null ? null : customerNames.get(booking.getCustomerId()),
                booking.getCompanyId() == null ? null : companyNames.get(booking.getCompanyId()),
                booking.getWorkerId() == null ? null : workerNames.get(booking.getWorkerId()))));
    }

    private List<Long> bookingIds(List<Booking> bookings, Function<Booking, Long> getId) {
        return bookings.stream().map(getId).filter(Objects::nonNull).distinct().toList();
    }

    public BookingResult<?> getBookingStatistics() {

        BookingStatics result = new BookingStatics(
            bookingRepository.countByStatus("NEW-REQUEST"),
            bookingRepository.countByStatus("IN-PROGRESS"),
            bookingRepository.countByStatus("CANCELLED"),
            bookingRepository.countByStatus("COMPLETED")
        );

        return BookingResult.ok(result);
    }
}
