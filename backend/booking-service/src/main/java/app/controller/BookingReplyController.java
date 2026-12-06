package app.controller;

import app.dto.CustomerReplyRequest;
import app.dto.WorkerReplyRequest;
import app.service.BookingReplyService;
import app.service.BookingResult;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/booking")
public class BookingReplyController {

    private final BookingReplyService bookingReplyService;

    public BookingReplyController(BookingReplyService bookingReplyService) {
        this.bookingReplyService = bookingReplyService;
    }

    @PostMapping("/workerReply")
    public ResponseEntity<String> replyByWorker(@RequestBody WorkerReplyRequest req, @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingReplyService.replyByWorker(token, req));
    }

    @PostMapping("/customerReply")
    public ResponseEntity<String> replyByCustomer(@RequestBody CustomerReplyRequest req, @CookieValue(value = "SESSION", required = false) String token) {
        return toResponse(bookingReplyService.replyByCustomer(token, req));
    }

    @GetMapping("/workers/{workerId}/reviews")
    public ResponseEntity<?> getWorkerProfileReviews(@PathVariable Long workerId,
            @CookieValue(value = "SESSION", required = false) String token) {
        var result = bookingReplyService.getWorkerProfileReviews(token, workerId);
        return ResponseEntity.status(result.status()).body(result.body());
    }

    private ResponseEntity<String> toResponse(BookingResult<String> result) {
        return ResponseEntity.status(result.status()).body(result.body());
    }
}
