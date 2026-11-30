package app.controller;

import app.service.BookingPhotoService;
import app.service.BookingPhotoService.BookingPhotoResult;
import app.service.BookingResult;
import org.springframework.core.io.Resource;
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
import java.util.List;

@RestController
@RequestMapping("/api/booking")
public class PhotosController {

    private final BookingPhotoService bookingPhotoService;

    public PhotosController(BookingPhotoService bookingPhotoService) {
        this.bookingPhotoService = bookingPhotoService;
    }

    @PostMapping(value = "/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadBookingPhotos(@RequestParam("photos") List<MultipartFile> photos, @CookieValue(value = "SESSION", required = false) String token)throws IOException {
        return toResponse(bookingPhotoService.uploadPhotos(token, photos));
    }

    @DeleteMapping("/photos/{photoId}")
    public ResponseEntity<?> deleteStagedPhoto(@PathVariable Long photoId, @CookieValue(value = "SESSION", required = false) String token)throws IOException {
        return toResponse(bookingPhotoService.deleteStagedPhoto(token, photoId));
    }

    @GetMapping("/{bookingId}/photos")
    public ResponseEntity<?> getBookingPhotos(
            @PathVariable Long bookingId,
            @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingPhotoService.getBookingPhotos(token, bookingId));
    }

    @GetMapping("/{bookingId}/photos/{photoId}")
    public ResponseEntity<Resource> getBookingPhoto(
            @PathVariable Long bookingId,
            @PathVariable Long photoId,
            @CookieValue(value = "SESSION", required = false) String token)
            throws IOException {

        BookingPhotoResult result =bookingPhotoService.getBookingPhoto(token, bookingId, photoId);

        if (result.resource() == null) {
            return ResponseEntity.status(result.status()).build();
        }

        return ResponseEntity.status(result.status())
            .contentType(result.mediaType())
            .body(result.resource());
    }

    private ResponseEntity<?> toResponse(BookingResult<?> result) {
        return ResponseEntity.status(result.status()).body(result.body());
    }
}
