
package app.service;

import app.dto.CustomerBookingTotals;
import app.repository.BookingEarningsRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class BookingStatisticsService {

    private final BookingEarningsRepository bookingEarningsRepository;

    public BookingStatisticsService(BookingEarningsRepository bookingEarningsRepository) {
        this.bookingEarningsRepository = bookingEarningsRepository;
    }

    public List<CustomerBookingTotals> getCustomerBookingTotals(List<Long> customerIds) {
        return customerIds.isEmpty() ? List.of() : bookingEarningsRepository.findCustomerBookingTotals(customerIds);
    }

    public Map<String, Object> getBookingStatisticssGlobal() {

        LocalDateTime now = LocalDateTime.now();
    
        LocalDateTime thisMonthStart = now.withDayOfMonth(1).toLocalDate().atStartOfDay();
    
        LocalDateTime nextMonthStart = thisMonthStart.plusMonths(1);
        LocalDateTime previousMonthStart = thisMonthStart.minusMonths(1);
    
        long totalBookings = bookingEarningsRepository.count();
        long completedBookings = bookingEarningsRepository.countByStatus("COMPLETED");
        long cancelledBookings = bookingEarningsRepository.countByStatus("CANCELLED");
    
        long thisMonth = bookingEarningsRepository
            .countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                thisMonthStart, nextMonthStart
            );
    
        long previousMonth = bookingEarningsRepository
            .countByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                previousMonthStart, thisMonthStart
            );
    
        BigDecimal platformRevenue = bookingEarningsRepository.getCompletedRevenue();
    
        if (platformRevenue == null) 
            platformRevenue = BigDecimal.ZERO;
    
        BigDecimal averageBookingValue = BigDecimal.ZERO;
    
        if (completedBookings > 0) {
            averageBookingValue = platformRevenue.divide(
                BigDecimal.valueOf(completedBookings),
                2,
                RoundingMode.HALF_UP
            );
        }
    
        double completionRate = 0;
        double cancellationRate = 0;
        double monthlyGrowthPercentage = 0;
    
        if (totalBookings > 0) {
            completionRate = completedBookings * 100.0 / totalBookings;
            cancellationRate = cancelledBookings * 100.0 / totalBookings;
        }
    
        if (previousMonth > 0)
            monthlyGrowthPercentage =(thisMonth - previousMonth) * 100.0 / previousMonth;
    
        Map<String, Object> response = new LinkedHashMap<>();
    
        response.put("totalBookings", totalBookings);
        response.put("completedBookings", completedBookings);
        response.put("completionRate", Math.round(completionRate * 100.0) / 100.0);
        response.put("cancellationRate", Math.round(cancellationRate * 100.0) / 100.0);
        response.put("averageBookingValue", averageBookingValue);
        response.put("platformRevenue", platformRevenue);
        response.put("currency", "MAD");
        response.put("thisMonth", thisMonth);
        response.put("previousMonth", previousMonth);
        response.put("monthlyGrowthPercentage", Math.round(monthlyGrowthPercentage * 100.0) / 100.0);
    
        return response;
    }
}
