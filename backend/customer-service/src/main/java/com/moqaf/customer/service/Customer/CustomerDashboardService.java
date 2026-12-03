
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
import java.math.RoundingMode;

import java.time.LocalDateTime;
import java.time.YearMonth;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.ArrayList;

@Service
@AllArgsConstructor
public class CustomerDashboardService {

    private final CustomerBookingService customerBookingService;
    private final CustomerFavoriteRepository customerFavoriteRepository;
    private final WorkerServiceClient workerServiceClient;

    @Transactional
    public CustomerDashboardResponse getDashboard(
            String sessionCookie,
            Long customerId) {

        // 1. Get customer bookings, including complete worker responses
        List<CustomerBookingResponse> bookings =
                customerBookingService.getCustomerBookings(sessionCookie);

        if (bookings == null) {
            bookings = List.of();
        }

        // 2. Get customer favorites
        List<CustomerFavorite> favorites =
                customerFavoriteRepository
                        .findAllByCustomer_CustomerId(customerId);

        if (favorites == null) {
            favorites = List.of();
        }

        List<Long> favoriteWorkerIds = favorites.stream()
                .filter(Objects::nonNull)
                .map(CustomerFavorite::getWorkerId)
                .toList();
        Long availableFavoriteWorkers = workerServiceClient.countAvailableWorkers(favoriteWorkerIds);

        // 3. Calculate current and previous months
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

        long bookingsChange =
                currentMonthBookings - previousMonthBookings;

        // 4. Calculate spending
        BigDecimal currentMonthSpending =
                calculateSpending(bookings, currentMonth);

        BigDecimal previousMonthSpending =
                calculateSpending(bookings, previousMonth);

        BigDecimal spendingDelta = currentMonthSpending.subtract(previousMonthSpending);
        BigDecimal spendingChange = previousMonthSpending.signum() == 0
                ? (spendingDelta.signum() == 0 ? BigDecimal.ZERO : null)
                : spendingDelta.movePointRight(2).divide(previousMonthSpending, 2, RoundingMode.HALF_UP);

        // 5. General booking statistics
        long totalBookings = bookings.stream()
                .filter(Objects::nonNull)
                .count();

        long completedBookings = bookings.stream()
                .filter(Objects::nonNull)
                .filter(b -> "COMPLETED".equalsIgnoreCase(b.status()))
                .count();

        double completionRate = totalBookings == 0
                ? 0.0
                : (completedBookings * 100.0) / totalBookings;

        BigDecimal totalSpent = calculateSpending(bookings, null);

        // 6. Find upcoming booking
        // An IN-PROGRESS booking takes priority, even if scheduledAt is null.
        CustomerBookingResponse inProgressBooking = bookings.stream()
                .filter(Objects::nonNull)
                .filter(b -> "IN-PROGRESS".equalsIgnoreCase(b.status()))
                .findFirst()
                .orElse(null);

        CustomerBookingResponse upcomingBooking = inProgressBooking;

        // If there is no IN-PROGRESS booking, find the next future booking.
        if (upcomingBooking == null) {

            LocalDateTime now = LocalDateTime.now();

            upcomingBooking = bookings.stream()
                    .filter(Objects::nonNull)
                    .filter(b -> getScheduledAt(b) != null)
                    .filter(b -> getScheduledAt(b).isAfter(now))
                    .filter(b -> !isTerminalStatus(b.status()))
                    .min(Comparator.comparing(this::getScheduledAt))
                    .orElse(null);
        }

        DashboardBookingDto upcomingBookingDto =
                upcomingBooking != null
                        ? mapBooking(upcomingBooking)
                        : null;

        // 7. Get the three most recent bookings
        List<DashboardBookingDto> recentBookings = bookings.stream()
                .filter(Objects::nonNull)
                .sorted(Comparator.comparing(
                        this::getScheduledAt,
                        Comparator.nullsFirst(Comparator.naturalOrder())
                ).reversed())
                .limit(3)
                .map(this::mapBooking)
                .toList();

        // 8. Build statistics DTO
        DashboardStatisticsDto statistics =
                new DashboardStatisticsDto(
                        totalBookings,
                        bookingsChange,
                        completedBookings,
                        Math.round(completionRate * 100.0) / 100.0,
                        totalSpent,
                        spendingDelta,
                        spendingChange,
                        favoriteWorkerIds.size(),
                        availableFavoriteWorkers
                );

        // TODO: Implement customer profile and activity integration
        List<DashboardActivityDto> recentActivity = buildRecentActivity(bookings);

        return new CustomerDashboardResponse(
                null,
                statistics,
                upcomingBookingDto,
                recentBookings,
                recentActivity
        );
    }

    private List<DashboardActivityDto> buildRecentActivity(
        List<CustomerBookingResponse> bookings) {

        List<DashboardActivityDto> activities = new ArrayList<>();

        for (CustomerBookingResponse booking : bookings) {

                if (booking == null) {
                continue;
                }

                String service = booking.service() == null
                        ? "Service"
                        : booking.service();

                addActivity(
                        activities,
                        booking,
                        "BOOKING_CREATED",
                        "Booking created",
                        "You requested " + service,
                        booking.createdAt()
                );

                addActivity(
                        activities,
                        booking,
                        "BOOKING_ACCEPTED",
                        "Booking accepted",
                        "Your " + service + " booking was accepted",
                        booking.acceptedAt()
                );

                addActivity(
                        activities,
                        booking,
                        "BOOKING_COMPLETED",
                        "Booking completed",
                        "Your " + service + " service was completed",
                        booking.completedAt()
                );

                addActivity(
                        activities,
                        booking,
                        "BOOKING_CANCELLED",
                        "Booking cancelled",
                        booking.cancellationReason() == null
                                || booking.cancellationReason().isBlank()
                                ? "Your " + service + " booking was cancelled"
                                : booking.cancellationReason(),
                        booking.cancelledAt()
                );
        }

        return activities.stream()
                .sorted(
                        Comparator.comparing(
                                DashboardActivityDto::createdAt
                        ).reversed()
                )
                .limit(5)
                .toList();
}


    // Calculate completed booking spending
    private BigDecimal calculateSpending(
            List<CustomerBookingResponse> bookings,
            YearMonth month) {

        return bookings.stream()
                .filter(Objects::nonNull)
                .filter(b -> "COMPLETED".equalsIgnoreCase(b.status()))
                .filter(b -> b.price() != null)
                .filter(b -> month == null || month.equals(getSpendingMonth(b)))
                .map(b -> BigDecimal.valueOf(b.price()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private YearMonth getSpendingMonth(CustomerBookingResponse booking) {
        if (booking.completedAt() != null) {
            return YearMonth.from(booking.completedAt());
        }
        return booking.date() == null ? null : YearMonth.from(booking.date());
    }

    // Convert date and time into LocalDateTime
    private LocalDateTime getScheduledAt(
            CustomerBookingResponse booking) {

        if (booking.date() == null || booking.time() == null) {
            return null;
        }

        return LocalDateTime.of(
                booking.date(),
                booking.time()
        );
    }

    // Identify statuses that should not be considered upcoming
    private boolean isTerminalStatus(String status) {

        return "CANCELLED".equalsIgnoreCase(status)
                || "COMPLETED".equalsIgnoreCase(status)
                || "REJECTED".equalsIgnoreCase(status);
    }

    // Map complete booking response into dashboard booking DTO
    private DashboardBookingDto mapBooking(
            CustomerBookingResponse booking) {

        DashboardWorkerDto worker =
                mapDashboardWorker(booking.worker(), booking.workerId());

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
                booking.currency(),
                booking.reviewRating(),
                booking.reviewText(),
                booking.cancellationReason()
        );
    }

    private void addActivity(
                List<DashboardActivityDto> activities,
                CustomerBookingResponse booking,
                String type,
                String title,
                String description,
                LocalDateTime createdAt) {

        if (createdAt == null) return;

        activities.add(new DashboardActivityDto(
                booking.id(),
                type,
                title,
                description,
                booking.workerId(),
                createdAt
        ));
    }

    // Extract the worker from the complete Worker service respons
    private DashboardWorkerDto mapDashboardWorker(
            Object workerResponse,
            Long workerId) {

        if (!(workerResponse instanceof Map<?, ?> response)) {
            return null;
        }

        Map<?, ?> workerData = response;

        // Your endpoint returns a paginated response:

        Object content = response.get("content");

        if (content instanceof List<?> workers) {

            workerData = null;

            for (Object item : workers) {

                if (!(item instanceof Map<?, ?> worker)) {
                    continue;
                }

                Long returnedWorkerId = toLong(worker.get("id"));

                if (workerId != null &&
                        workerId.equals(returnedWorkerId)) {

                    workerData = worker;
                    break;
                }
            }
        }

        if (workerData == null) {
            return null;
        }

        String firstName = getText(workerData, "firstName");
        String lastName = getText(workerData, "lastName");

        String name = (
                (firstName == null ? "" : firstName) + " " +
                (lastName == null ? "" : lastName)
        ).trim();

        return new DashboardWorkerDto(
                toLong(workerData.get("id")),
                firstName,
                lastName,
                name,
                getText(workerData, "avatar"),
                getText(workerData, "profession"),
                toDouble(workerData.get("rating")),
                null,
                null,
                toBoolean(workerData.get("avaiable"),
                        workerData.get("available"))
        );
    }

    private String getText(Map<?, ?> data, String field) {

        Object value = data.get(field);

        return value == null ? null : value.toString();
    }

    private Long toLong(Object value) {

        if (value instanceof Number number) {
            return number.longValue();
        }

        if (value != null) {
            try {
                return Long.parseLong(value.toString());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }

    private Double toDouble(Object value) {

        if (value instanceof Number number) {
            return number.doubleValue();
        }

        if (value != null) {
            try {
                return Double.parseDouble(value.toString());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        return null;
    }

    private boolean toBoolean(Object primary, Object fallback) {

        Object value = primary != null ? primary : fallback;

        if (value instanceof Boolean bool) {
            return bool;
        }

        return value != null && Boolean.parseBoolean(value.toString());
    }
}
