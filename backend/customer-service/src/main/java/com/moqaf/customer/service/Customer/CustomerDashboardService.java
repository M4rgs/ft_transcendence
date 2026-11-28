package com.moqaf.customer.service.Customer;

import org.springframework.stereotype.Service;

import com.moqaf.customer.dto.Response.CustomerBookingResponse;
import com.moqaf.customer.dto.Response.CustomerDashboard.CustomerDashboardResponse;
import com.moqaf.customer.dto.Response.CustomerDashboard.DashboardActivityDto;
import com.moqaf.customer.dto.Response.CustomerDashboard.DashboardBookingDto;
import com.moqaf.customer.dto.Response.CustomerDashboard.DashboardStatisticsDto;
import com.moqaf.customer.dto.Response.CustomerDashboard.DashboardWorkerDto;

import com.moqaf.customer.entity.Customer.CustomerFavorite;
import com.moqaf.customer.repository.CustomerFavoriteRepository;
import com.moqaf.customer.service.Client.WorkerServiceClient;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Objects;
import java.util.Comparator;


@Service 
@AllArgsConstructor 
public class CustomerDashboardService {
    
    private final CustomerBookingService customerBookingService;
    private final CustomerFavoriteRepository customerFavoriteRepository;
    private final WorkerServiceClient workerServiceClient;


    @Transactional 
    public CustomerDashboardResponse getDashboard(String sessionCookie, Long customerId){


        

        List<CustomerBookingResponse> bookings =  customerBookingService.getCustomerBookings(sessionCookie);

        if (bookings == null) {
            bookings = List.of();
        }


        List<CustomerFavorite> favorites =
        customerFavoriteRepository.findAllByCustomer_CustomerId(customerId);
        
        if (favorites == null) {
                favorites = List.of();
        }

        long favoriteWorkers = favorites.stream()
                .filter(Objects::nonNull)
                .count();

        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        long currentMonthBookings = bookings.stream()
                .filter(Objects::nonNull)
                .filter(b -> b.date() != null)
                .filter(b -> YearMonth.from(b.date()).equals(currentMonth))
                .count();

        long previousMonthBookings = bookings.stream()
                .filter(Objects::nonNull)
                .filter(b -> b.date() != null)
                .filter(b -> YearMonth.from(b.date()).equals(previousMonth))
                .count();

        long bookingsChange = currentMonthBookings - previousMonthBookings;


        BigDecimal currentMonthSpending = calculateSpending(
                bookings, currentMonth);

        BigDecimal previousMonthSpending = calculateSpending(
                bookings, previousMonth);

        double spendingChange = previousMonthSpending.compareTo(BigDecimal.ZERO) == 0
                ? 0.0
                : currentMonthSpending.subtract(previousMonthSpending)
                        .multiply(BigDecimal.valueOf(100))
                        .divide(previousMonthSpending, 2,
                                java.math.RoundingMode.HALF_UP)
                        .doubleValue();

        long totalBookings = bookings.stream()
        .filter(Objects::nonNull)
        .count();

        Long completedBookings = bookings.stream()
                .filter(Objects::nonNull)
                .filter(b -> "COMPLETED".equalsIgnoreCase(b.status()))
                .count();

        
        double completionRate = totalBookings == 0 ? 0.0 : (completedBookings.doubleValue() * 100.0) / totalBookings;

        BigDecimal totalSpent = bookings.stream()
                        .filter(Objects::nonNull)
                        .filter(b -> "COMPLETED".equalsIgnoreCase(b.status()))
                        .filter(b -> b.price() != null)
                        .map(b -> BigDecimal.valueOf(b.price()))
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
        

        LocalDateTime now = LocalDateTime.now();

        var upcomingBooking = bookings.stream()
                .filter(Objects::nonNull)
                .filter(booking -> booking.date() != null)
                .filter(booking -> booking.time() != null)
                .filter(booking -> {
                    LocalDateTime scheduledAt = LocalDateTime.of(
                            booking.date(),
                            booking.time()
                    );

                    return scheduledAt.isAfter(now);
                })
                .filter(booking ->
                        !"CANCELLED".equalsIgnoreCase(booking.status()))
                .min(Comparator.comparing(booking ->
                        LocalDateTime.of(booking.date(), booking.time())));

        DashboardBookingDto upcomingBookingDto =
                upcomingBooking.map(this::mapBooking).orElse(null);     

        List<DashboardBookingDto> recentBookings = bookings.stream()
                .filter(Objects::nonNull)
                .sorted(Comparator.comparing(
                        (CustomerBookingResponse booking) -> {
                            LocalDateTime scheduledAt = getScheduledAt(booking);
                            return scheduledAt != null
                                    ? scheduledAt
                                    : LocalDateTime.MIN;
                        },
                        Comparator.reverseOrder()))
                .limit(3)
                .map(this::mapBooking)
                .toList();

        DashboardStatisticsDto statistics =
                new DashboardStatisticsDto(
                        totalBookings,
                        bookingsChange,
                        completedBookings,
                        Math.round(completionRate * 100.0) / 100.0,
                        totalSpent,
                        spendingChange,
                        favoriteWorkers,
                        0
                );

        List<DashboardActivityDto> recentActivity = List.of();

        return new CustomerDashboardResponse(
                null, // Customer profile integration
                statistics,
                upcomingBookingDto,
                recentBookings,
                recentActivity
        );
    }



    private BigDecimal calculateSpending(
        List<CustomerBookingResponse> bookings,
        YearMonth month) {

    return bookings.stream()
            .filter(Objects::nonNull)
            .filter(b -> "COMPLETED".equalsIgnoreCase(b.status()))
            .filter(b -> b.price() != null)
            .filter(b -> month == null ||
                    (b.date() != null &&
                    YearMonth.from(b.date()).equals(month)))
            .map(b -> BigDecimal.valueOf(b.price()))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
}


    private LocalDateTime getScheduledAt(CustomerBookingResponse booking) {

        if (booking.date() == null || booking.time() == null) {
            return null;
        }

        return LocalDateTime.of(booking.date(), booking.time());
    }

    private DashboardBookingDto mapBooking(CustomerBookingResponse booking) {

        DashboardWorkerDto worker = null;

        return new DashboardBookingDto(
                booking.id(),
                worker,
                booking.service(),
                booking.description(),
                booking.status(),
                getScheduledAt(booking),
                booking.address(),
                booking.price() == null
                        ? BigDecimal.ZERO
                        : BigDecimal.valueOf(booking.price()),
                booking.currency()
        );
    }


}
