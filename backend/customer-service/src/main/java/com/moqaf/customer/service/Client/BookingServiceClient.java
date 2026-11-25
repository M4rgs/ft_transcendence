package com.moqaf.customer.service.Client;



import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import com.moqaf.customer.dto.Response.BookingServiceResponse;
import java.util.List;



@Service
public class BookingServiceClient {

    private final RestClient bookingRestClient;

    public BookingServiceClient(@Qualifier("bookingRestClient") RestClient bookingRestClient) {
        this.bookingRestClient = bookingRestClient;
    }

    public List<BookingServiceResponse> getCustomerBookings(String sessionCookie) {

        try{
            List<BookingServiceResponse> bookings = bookingRestClient.get()
                .uri("/api/booking/get/customer")
                .cookie("SESSION", sessionCookie)
                .retrieve()
                .body(new ParameterizedTypeReference<List<BookingServiceResponse>>() {});
            
            return bookings != null ? bookings : List.of();

        }catch(RestClientResponseException e){

            throw new ResponseStatusException(
                e.getStatusCode(),
                e.getResponseBodyAsString(),
                e
            );

        }catch(ResourceAccessException e){

            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Booking Service is currently unavailable",
                e
            );

        }

    }
}