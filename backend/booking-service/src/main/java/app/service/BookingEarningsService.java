package app.service;

import app.repository.BookingEarningsRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BookingEarningsService {

    private final BookingEarningsRepository bookingEarningsRepository;

    public BookingEarningsService(BookingEarningsRepository bookingEarningsRepository) {
        this.bookingEarningsRepository = bookingEarningsRepository;
    }

    public Map<String, Object> getYearlyEarnings(int year) {

        List<Object[]> results = bookingEarningsRepository.getMonthlyEarnings(year);

        Map<Integer, Double> earnings = new HashMap<>();

        for (Object[] row : results) {
            int month = ((Number) row[0]).intValue();
            double amount = ((Number) row[1]).doubleValue();

            earnings.put(month, amount);
        }

        List<Map<String, Object>> data = new ArrayList<>();

        for (int i = 1; i <= 12; i++) {
            Map<String, Object> monthData = new LinkedHashMap<>();

            monthData.put("month", String.format("%d-%02d", year, i));
            monthData.put("revenue", earnings.getOrDefault(i, 0.0));

            data.add(monthData);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("currency", "MAD");
        response.put("data", data);

        return response;
    }
}