package app.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import app.dto.AdminBookingPageResponse;
import app.dto.AdminBookingStatisticsResponse;

@Service
public class BookingServiceClient {
    private final RestClient client;

    public BookingServiceClient(RestClient bookingClient) {
        this.client = bookingClient;
    }
    public AdminBookingPageResponse getBookings(int page, int size, String status)
    {
        return client.get()
            .uri(uriBuilder -> {
                uriBuilder.path("/api/booking/getByStatus");
                if (status != null && !status.isBlank())
                    uriBuilder.queryParam("status", status);
                uriBuilder.queryParam("page", page);
                uriBuilder.queryParam("size", size);

                return uriBuilder.build();
            })
            .retrieve()
            .body(AdminBookingPageResponse.class);
    }

    public AdminBookingStatisticsResponse getStatistics()
    {
        return client.get()
            .uri("/api/booking/getStatistics")
            .retrieve()
            .body(AdminBookingStatisticsResponse.class);
    }
}

