package com.moqaf.customer.service.Customer;

import com.moqaf.customer.dto.Response.CustomerInfo;


import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.dto.Response.BookingServiceResponse;
import com.moqaf.customer.dto.Response.CustomerBookingResponse;
import com.moqaf.customer.service.Client.BookingServiceClient;
import com.moqaf.customer.service.Client.WorkerServiceClient;

import lombok.AllArgsConstructor;

import org.springframework.stereotype.Service;
import java.util.List;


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

    public List<CustomerBookingResponse> getCustomerBookings(String sessionCookie) {
        
        List <BookingServiceResponse> bookings = bookingServiceClient.getCustomerBookings(sessionCookie);

        if (bookings == null || bookings.isEmpty()){
            return  List.of();
        }

        return bookings.stream().map(this::mapBooking).toList();
        
    }

    private CustomerBookingResponse mapBooking(BookingServiceResponse booking) {
        
        Object worker = null;

        if (booking.workerId() != null){
            worker = workerServiceClient.getWorkerById(booking.workerId());
        }

        return new CustomerBookingResponse(
            booking.id(),
            booking.workerId(),
            worker,
            booking.selectedService() != null ? booking.selectedService() : booking.service(),
            booking.status(),
            booking.scheduledAt() != null ? booking.scheduledAt().toLocalDate() : null,
            booking.scheduledAt() != null ? booking.scheduledAt().toLocalTime() : null,
            booking.price(),
            booking.currency(),
            booking.location(),
            booking.urgency(),
            booking.description()
        );


    }
}
