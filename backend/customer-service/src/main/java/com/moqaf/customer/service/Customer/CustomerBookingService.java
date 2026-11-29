package com.moqaf.customer.service.Customer;

import com.moqaf.customer.dto.Response.CustomerInfo;
import com.moqaf.customer.dto.Response.BookingServiceResponse;
import com.moqaf.customer.dto.Response.CustomerBookingResponse;
import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.service.Client.BookingServiceClient;
import com.moqaf.customer.service.Client.WorkerServiceClient;

import lombok.AllArgsConstructor;

import org.springframework.stereotype.Service;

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
                        customer.getPhoneNumber()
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
                workerCache.put(
                        workerId,
                        workerServiceClient.getWorkerById(workerId)
                );
            }

            worker = workerCache.get(workerId);
        }

        String service = booking.selectedService();

        if (service == null || service.isBlank()) {
            service = booking.service();
        }

        return new CustomerBookingResponse(
                booking.id(),
                workerId,
                worker,
                service,
                booking.status(),
                booking.scheduledAt() != null
                        ? booking.scheduledAt().toLocalDate()
                        : null,
                booking.scheduledAt() != null
                        ? booking.scheduledAt().toLocalTime()
                        : null,
                booking.price(),
                booking.currency(),
                booking.location(),
                booking.urgency(),
                booking.description()
        );
    }
}
