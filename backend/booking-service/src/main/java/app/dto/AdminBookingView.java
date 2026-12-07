package app.dto;

import app.entity.Booking;
import java.time.LocalDateTime;

public record AdminBookingView(
    Long id, Long customerId, String customerName, Long companyId, String companyName,
    Long workerId, String workerName, String service,
    LocalDateTime scheduledAt, Double price, String currency, String status
) {
    public AdminBookingView(Booking booking, String customerName, String companyName, String workerName) {
        this(booking.getId(), booking.getCustomerId(), customerName, booking.getCompanyId(), companyName,
                booking.getWorkerId(), workerName, booking.getService(), booking.getScheduledAt(),
                booking.getPrice(), booking.getCurrency(), booking.getStatus());
    }
}
