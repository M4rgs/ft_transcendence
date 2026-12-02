package app.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AdminBookingPageResponse;
import app.dto.AdminBookingKpiResponse;
import app.dto.AdminMonthlyRevenueResponse;
import app.dto.AdminBookingStatisticsResponse;


@Service
public class AdminBookingService {
    private final BookingServiceClient bookingServiceClient;

    public AdminBookingService(BookingServiceClient bookingServiceClient) {
        this.bookingServiceClient = bookingServiceClient;
    }

    public AdminBookingPageResponse getBookings(String status, int page, int size)
    {
        if (status != null && !status.isBlank()
                && !status.equals("NEW-REQUEST")
                && !status.equals("IN-PROGRESS")
                && !status.equals("COMPLETED")
                && !status.equals("CANCELLED")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "status must be NEW-REQUEST, IN-PROGRESS, COMPLETED, or CANCELLED"
            );
        }
        if (page < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "page must not be negative"
            );
        }

        if (size <= 0 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "size must be between 1 and 100"
            );
        }
        return bookingServiceClient.getBookings(page, size, status);
    }

    public AdminBookingStatisticsResponse getStatistics()
    {
        return bookingServiceClient.getStatistics();
    }

    public AdminBookingKpiResponse getKpis()
    {
        return bookingServiceClient.getKpis();
    }

    public AdminMonthlyRevenueResponse getMonthlyRevenue(int year)
    {
        return bookingServiceClient.getMonthlyRevenue(year);
    }
}
