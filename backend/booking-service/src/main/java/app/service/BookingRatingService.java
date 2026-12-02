package app.service;

import app.client.BookingClient;
import app.repository.BookingRepository;
import org.springframework.stereotype.Service;

@Service
public class BookingRatingService {

    private final BookingRepository bookingRepository;
    private final BookingClient bookingClient;

    public BookingRatingService(BookingRepository bookingRepository,BookingClient bookingClient) {
        
        this.bookingRepository = bookingRepository;
        this.bookingClient = bookingClient;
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
}
