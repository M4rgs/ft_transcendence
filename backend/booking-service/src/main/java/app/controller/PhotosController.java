package app.controller;

import app.entity.Booking;
import app.entity.BookingPhotoUpload;
import app.repository.BookingPhotoUploadRepository;
import app.repository.BookingRepository;
import app.service.JwtService;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/booking")
public class PhotosController {

    private static final long MAX_PHOTO_SIZE = 5L * 1024 * 1024;
    private static final Path UPLOAD_ROOT = Paths.get("/app/uploads/bookings").toAbsolutePath().normalize();

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingPhotoUploadRepository photoRepository;

    public PhotosController(
            JwtService jwtService,
            BookingRepository bookingRepository,
            BookingPhotoUploadRepository photoRepository) {
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.photoRepository = photoRepository;
    }

    @PostMapping(value = "/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadBookingPhotos(
            @RequestParam("photos") List<MultipartFile> photos,
            @CookieValue(value = "SESSION", required = false) String token) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only customers can upload booking photos");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        List<BookingPhotoUpload> stagedPhotos =
                photoRepository.findByCustomerIdAndBookingIdIsNull(customerId);

        if (photos == null || photos.isEmpty())
            return ResponseEntity.badRequest().body("Please select at least one photo");

        if (stagedPhotos.size() + photos.size() > 4)
            return ResponseEntity.badRequest().body("Maximum 4 photos allowed per booking");

        for (MultipartFile photo : photos) {
            if (photo.isEmpty())
                return ResponseEntity.badRequest().body("Empty photos are not allowed");

            if (photo.getSize() > MAX_PHOTO_SIZE)
                return ResponseEntity.badRequest().body("Each photo must be 5 MB or smaller");

            if (extensionFor(photo.getContentType()) == null)
                return ResponseEntity.badRequest().body("Only JPEG, PNG, GIF, or WebP images are allowed");
        }

        Path customerDirectory = UPLOAD_ROOT.resolve(customerId.toString()).normalize();
        Files.createDirectories(customerDirectory);

        List<Long> uploadedIds = new ArrayList<>();

        for (MultipartFile photo : photos) {
            String contentType = photo.getContentType();
            String filename = UUID.randomUUID() + extensionFor(contentType);
            Files.copy(photo.getInputStream(), customerDirectory.resolve(filename));

            BookingPhotoUpload upload = new BookingPhotoUpload();
            upload.setCustomerId(customerId);
            upload.setFilename(filename);
            upload.setContentType(contentType);
            uploadedIds.add(photoRepository.save(upload).getId());
        }

        return ResponseEntity.ok(uploadedIds);
    }

    @DeleteMapping("/photos/{photoId}")
    public ResponseEntity<?> deleteStagedPhoto(
            @PathVariable Long photoId,
            @CookieValue(value = "SESSION", required = false) String token) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Only customers can remove booking photos");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        BookingPhotoUpload photo = photoRepository.findById(photoId).orElse(null);

        if (photo == null || !customerId.equals(photo.getCustomerId()))
            return ResponseEntity.notFound().build();

        if (photo.getBookingId() != null)
            return ResponseEntity.badRequest().body("Photos attached to a booking cannot be removed here");

        Files.deleteIfExists(pathFor(photo));
        photoRepository.delete(photo);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/{bookingId}/photos")
    public ResponseEntity<?> getBookingPhotos(
            @PathVariable Long bookingId,
            @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Booking booking = bookingRepository.findById(bookingId).orElse(null);

        if (booking == null)
            return ResponseEntity.notFound().build();

        if (!canAccessBooking(booking, token))
            return ResponseEntity.status(403).body("You are not authorized to view these photos");

        return ResponseEntity.ok(booking.getPhotos());
    }

    @GetMapping("/{bookingId}/photos/{photoId}")
    public ResponseEntity<Resource> getBookingPhoto(
            @PathVariable Long bookingId,
            @PathVariable Long photoId,
            @CookieValue(value = "SESSION", required = false) String token) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).build();

        Booking booking = bookingRepository.findById(bookingId).orElse(null);

        if (booking == null)
            return ResponseEntity.notFound().build();

        if (!canAccessBooking(booking, token))
            return ResponseEntity.status(403).build();

        BookingPhotoUpload photo = photoRepository.findByIdAndBookingId(photoId, bookingId).orElse(null);

        if (photo == null)
            return ResponseEntity.notFound().build();

        Path file = pathFor(photo);

        if (!file.startsWith(UPLOAD_ROOT) || !Files.exists(file))
            return ResponseEntity.notFound().build();

        Resource resource = new UrlResource(file.toUri());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(photo.getContentType()))
                .body(resource);
    }

    private boolean canAccessBooking(Booking booking, String token) {
        String role = jwtService.getRole(token);
        Long userId = Long.parseLong(jwtService.getUserId(token));

        return ("customer".equals(role) && userId.equals(booking.getCustomerId()))
                || ("worker".equals(role) && userId.equals(booking.getWorkerId()));
    }

    private Path pathFor(BookingPhotoUpload photo) {
        return UPLOAD_ROOT.resolve(photo.getCustomerId().toString())
                .resolve(photo.getFilename())
                .normalize();
    }

    private String extensionFor(String contentType) {
        if (contentType == null)
            return null;

        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            case "image/webp" -> ".webp";
            default -> null;
        };
    }
}
