package app.service;

import app.client.BookingClient;
import app.dto.BookingCompanyResponse;
import app.dto.BookingCustomerResponse;
import app.dto.BookingWorkerResponse;
import app.dto.CustomerInfo;
import app.dto.WorkerInfo;
import app.entity.Booking;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class BookingMapper {

    private final BookingClient bookingClient;

    public BookingMapper(BookingClient bookingClient) {
        this.bookingClient = bookingClient;
    }

    public BookingCustomerResponse toCustomerResponse(Booking booking) {
        WorkerInfo worker = bookingClient.getWorkerInfo(booking.getWorkerId());

        return new BookingCustomerResponse(
            booking.getId(),
            booking.getWorkerId(),
            worker,
            booking.getSelectedService(),
            booking.getStatus(),
            booking.getScheduledAt(),
            booking.getPrice(),
            booking.getLocation(),
            booking.getDescription(),
            booking.getUrgency(),
            booking.getAddressType(),
            booking.getCurrency(),
            booking.getPhotos(),

            booking.getCreatedAt(),
            booking.getAccepted_at(),
            booking.getCompleted_at(),
            booking.getCancelled_at(),
            booking.getCancellation_reason(),
            booking.getReviewRating(),
            booking.getReviewText(),
            booking.getReviewedAt(),
            booking.getReviewTextCustomer()
        );
    }

    public BookingCompanyResponse toCompanyResponse(Booking booking) {
        
        WorkerInfo worker = bookingClient.getWorkerInfo(booking.getWorkerId());

        return new BookingCompanyResponse(
            booking.getId(),
            booking.getWorkerId(),
            worker,
            booking.getSelectedService(),
            booking.getProjectId(),
            booking.getStatus(),
            booking.getScheduledAt(),
            booking.getPrice(),
            booking.getLocation(),
            booking.getDescription(),
            booking.getUrgency(),
            booking.getAddressType(),
            booking.getCurrency(),
            booking.getPhotos(),
            booking.getCompleted_at(),
            booking.getCancelled_at(),
            booking.getCancellation_reason()
        );
    }

   public BookingWorkerResponse toWorkerResponse(Booking booking, String companyName) {
    CustomerInfo customer = null;

    if (booking.getCustomerId() != null) {
        List<CustomerInfo> customers =
            bookingClient.getCustomerInfo(List.of(booking.getCustomerId()));

        if (customers != null && !customers.isEmpty()) {
            customer = customers.get(0);
        }
    }
    return new BookingWorkerResponse(
        booking.getId(),
        booking.getWorkerId(),
        customer,
        booking.getProjectId(),
        booking.getCompanyId(),
        companyName,
        booking.getScheduledAt(),
        booking.getScheduledAt().toLocalDate(),
        booking.getScheduledAt().toLocalTime(),
        booking.getCreatedAt(),
        booking.getCompleted_at(),
        booking.getAccepted_at(),
        booking.getCancelled_at(),
        booking.getService(),
        booking.getUrgency(),
        booking.getSelectedService(),
        booking.getDescription(),
        booking.getAddressType(),
        booking.getLocation(),
        booking.getCancellation_reason(),
        booking.getPrice(),
        booking.getCurrency(),
        booking.getStatus(),
        booking.getReviewRating(),
        booking.getReviewText(),
        booking.getReviewTextCustomer(),
        booking.getPhotos()
    );
}
}
