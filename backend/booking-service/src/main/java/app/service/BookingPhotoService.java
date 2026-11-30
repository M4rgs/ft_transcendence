package app.service;

import app.entity.Booking;
import app.entity.BookingPhotoUpload;
import app.repository.BookingPhotoUploadRepository;
import app.repository.BookingRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class BookingPhotoService {

    private static final long MAX_PHOTO_SIZE = 5L * 1024 * 1024;
    private static final Path UPLOAD_ROOT = Paths.get("/app/uploads/bookings").toAbsolutePath().normalize();

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;
    private final BookingPhotoUploadRepository photoRepository;

    public BookingPhotoService( JwtService jwtService, BookingRepository bookingRepository, BookingPhotoUploadRepository photoRepository) {

        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.photoRepository = photoRepository;
    }

    public BookingResult<?> uploadPhotos(String token, List<MultipartFile> photos) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only customers can upload booking photos");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        List<BookingPhotoUpload> stagedPhotos = photoRepository.findByCustomerIdAndBookingIdIsNull(customerId);

        if (photos == null || photos.isEmpty())
            return BookingResult.badRequest("Please select at least one photo");
        if (stagedPhotos.size() + photos.size() > 4)
            return BookingResult.badRequest("Maximum 4 photos allowed per booking");

        for (MultipartFile photo : photos) {
            if (photo.isEmpty())
                return BookingResult.badRequest("Empty photos are not allowed");
            if (photo.getSize() > MAX_PHOTO_SIZE)
                return BookingResult.badRequest("Each photo must be 5 MB or smaller");
            if (extensionFor(photo.getContentType()) == null)
                return BookingResult.badRequest("Only JPEG, PNG, GIF, or WebP images are allowed");
        }

        Path customerDirectory = UPLOAD_ROOT.resolve(customerId.toString()).normalize();
        Files.createDirectories(customerDirectory);

        List<Long> uploadedIds = new ArrayList<>();

        for (MultipartFile photo : photos) {
            String filename = UUID.randomUUID() + extensionFor(photo.getContentType());

            Files.copy(photo.getInputStream(), customerDirectory.resolve(filename));

            BookingPhotoUpload upload = new BookingPhotoUpload();
            upload.setCustomerId(customerId);
            upload.setFilename(filename);
            upload.setContentType(photo.getContentType());
            uploadedIds.add(photoRepository.save(upload).getId());
        }

        return BookingResult.ok(uploadedIds);
    }

    public BookingResult<?> deleteStagedPhoto(String token, Long photoId) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        if (!"customer".equals(jwtService.getRole(token)))
            return BookingResult.forbidden("Only customers can remove booking photos");

        Long customerId = Long.parseLong(jwtService.getUserId(token));
        BookingPhotoUpload photo = photoRepository.findById(photoId).orElse(null);

        if (photo == null || !customerId.equals(photo.getCustomerId()))
            return BookingResult.notFound(null);
        if (photo.getBookingId() != null)
            return BookingResult.badRequest("Photos attached to a booking cannot be removed here");

        Files.deleteIfExists(pathFor(photo));
        photoRepository.delete(photo);

        return BookingResult.ok(null);
    }

    public BookingResult<?> getBookingPhotos(String token, Long bookingId) {

        if (token == null || !jwtService.isValidateJwt(token))
            return BookingResult.unauthorized("Not authenticated");

        Booking booking = bookingRepository.findById(bookingId).orElse(null);
        if (booking == null)
            return BookingResult.notFound(null);

        if (!canAccessBooking(booking, token))
            return BookingResult.forbidden("You are not authorized to view these photos");

        return BookingResult.ok(booking.getPhotos());
    }

    public BookingPhotoResult getBookingPhoto(String token, Long bookingId, Long photoId) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return new BookingPhotoResult(org.springframework.http.HttpStatus.UNAUTHORIZED, null, null);

        Booking booking = bookingRepository.findById(bookingId).orElse(null);

        if (booking == null)
            return new BookingPhotoResult(org.springframework.http.HttpStatus.NOT_FOUND,null, null);

        if (!canAccessBooking(booking, token))
            return new BookingPhotoResult(org.springframework.http.HttpStatus.FORBIDDEN,null, null);

        BookingPhotoUpload photo =photoRepository.findByIdAndBookingId(photoId, bookingId).orElse(null);

        if (photo == null)
            return new BookingPhotoResult(org.springframework.http.HttpStatus.NOT_FOUND,null, null);

        Path file = pathFor(photo);

        if (!file.startsWith(UPLOAD_ROOT) || !Files.exists(file))
            return new BookingPhotoResult(org.springframework.http.HttpStatus.NOT_FOUND,null, null);

        Resource resource = new UrlResource(file.toUri());

        return new BookingPhotoResult(org.springframework.http.HttpStatus.OK,resource, MediaType.parseMediaType(photo.getContentType()));
    }

    private boolean canAccessBooking(Booking booking, String token) {

        String role = jwtService.getRole(token);
        Long userId = Long.parseLong(jwtService.getUserId(token));

        return ("customer".equals(role) && userId.equals(booking.getCustomerId())) || ("worker".equals(role) && userId.equals(booking.getWorkerId()));
    }

    private Path pathFor(BookingPhotoUpload photo) {

        return UPLOAD_ROOT.resolve(photo.getCustomerId().toString()).resolve(photo.getFilename()).normalize();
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

    public record BookingPhotoResult(org.springframework.http.HttpStatus status, Resource resource, MediaType mediaType) {}
}
