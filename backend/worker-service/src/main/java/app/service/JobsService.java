package app.service;

import app.client.BookingClient;
import app.dto.BookingResponse;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class JobsService {

    private final BookingClient bookingClient;

    public JobsService(BookingClient bookingClient) {
        this.bookingClient = bookingClient;
    }

    public Map<String, Object> getYearlyJobs(Long workerId, String token, int year) {

        List<BookingResponse> bookings = bookingClient.getBookingsByWorker(token);

        String[] months = {
            "January", "February", "March", "April",
            "May", "June", "July", "August",
            "September", "October", "November", "December"
        };

        List<Map<String, Object>> monthlyJobs = new ArrayList<>();
        for (int i = 1; i <= 12; i++) {
            Map<String, Object> month = new HashMap<>();

            month.put("month", months[i - 1]);
            month.put("pending", 0L);
            month.put("accepted", 0L);
            month.put("inProgress", 0L);
            month.put("newRequest", 0L);
            month.put("cancelled", 0L);
            month.put("noShow", 0L);
            month.put("completed", 0L);

            for (BookingResponse booking : bookings) {
                if (booking == null || booking.scheduledAt() == null)
                    continue;
                    
                if (booking.scheduledAt().getYear() != year ||
                    booking.scheduledAt().getMonthValue() != i)
                    continue;

                String status = booking.status();

                switch (status) {
                    case "PENDING" -> month.put("pending", (Long) month.get("pending") + 1);
                    case "ACCEPTED" -> month.put("accepted", (Long) month.get("accepted") + 1);
                    case "IN-PROGRESS" -> month.put("inProgress", (Long) month.get("inProgress") + 1);
                    case "NEW-REQUEST" -> month.put("newRequest", (Long) month.get("newRequest") + 1);
                    case "CANCELLED" -> month.put("cancelled", (Long) month.get("cancelled") + 1);
                    case "NO-SHOW" -> month.put("noShow", (Long) month.get("noShow") + 1);
                    case "COMPLETED" -> month.put("completed", (Long) month.get("completed") + 1);
                }
            }

            monthlyJobs.add(month);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("year", year);
        response.put("monthlyJobs", monthlyJobs);

        return response;
    }
}