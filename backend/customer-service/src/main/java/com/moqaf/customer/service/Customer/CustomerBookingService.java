package com.moqaf.customer.service.Customer;

import com.moqaf.customer.dto.Response.CustomerInfo;
import com.moqaf.customer.dto.Response.BookingServiceResponse;
import com.moqaf.customer.dto.Response.CustomerBookingResponse;
import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.service.Client.BookingServiceClient;
import com.moqaf.customer.service.Client.WorkerServiceClient;

import lombok.AllArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@AllArgsConstructor
public class CustomerBookingService {

    private final CustomerRepository customerRepository;
    private final BookingServiceClient bookingServiceClient;
    private final WorkerServiceClient workerServiceClient;

    public List<CustomerInfo> getCustomersByUserIds(List<Long> userIds) {

        return customerRepository.findAllByCustomerIdIn(userIds)
                .stream()
                .map(customer -> new CustomerInfo(
                        customer.getCustomerId(),
                        customer.getFirstName(),
                        customer.getLastName(),
                        customer.getEmail(),
                        customer.getPhoneNumber(),
                        customer.getPhotoAdmin()
                ))
                .toList();
    }

    public List<CustomerBookingResponse> getCustomerBookings(
            String sessionCookie) {

        List<BookingServiceResponse> bookings =
                bookingServiceClient.getCustomerBookings(sessionCookie);

        if (bookings == null || bookings.isEmpty()) {
            return List.of();
        }

        Map<Long, Object> workerCache = new HashMap<>();

        return bookings.stream()
                .map(booking -> mapBooking(booking, workerCache))
                .toList();
    }

    private CustomerBookingResponse mapBooking(
            BookingServiceResponse booking,
            Map<Long, Object> workerCache) {

        Long workerId = booking.workerId();

        Object worker = null;

        if (workerId != null) {

            if (!workerCache.containsKey(workerId)) {
                try {
                    workerCache.put(workerId, workerServiceClient.getWorkerById(workerId));
                } catch (ResponseStatusException error) {
                    if (error.getStatusCode() != HttpStatus.NOT_FOUND) throw error;
                    workerCache.put(workerId, booking.worker());
                }
            }

            worker = workerCache.get(workerId);
        }

        String service = booking.selectedService();

        if (service == null || service.isBlank()) {
            service = booking.service();
        }

        var scheduledAt = booking.scheduledAt();

        return new CustomerBookingResponse(
                booking.id(),
                workerId,
                worker,
                service,
                booking.status(),
                scheduledAt == null ? booking.date() : scheduledAt.toLocalDate(),
                scheduledAt == null ? booking.time() : scheduledAt.toLocalTime(),
                booking.price(),
                booking.currency(),
                booking.address(),
                booking.urgency(),
                booking.description(),
                booking.createdAt(),
                booking.acceptedAt(),
                booking.completedAt(),
                booking.cancelledAt(),
                booking.cancellationReason(),
                booking.reviewRating(),
                booking.reviewText(),
                booking.reviewedAt(),
                booking.workerFeedback()
        );
    }
}
