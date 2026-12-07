package app.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class BookingClient {
    private static final Set<String> BOOKED_WORKER_STATUSES = Set.of(
            "NEW-REQUEST", "PENDING", "ACCEPTED", "IN-PROGRESS", "COMPLETED"
    );
    private final RestClient restClient;

    public BookingClient(
            @Value("${booking.service.url:http://booking-service:8893}")
            String bookingServiceUrl) {
        this.restClient = RestClient.create(bookingServiceUrl);
    }

    public List<Map<String, Object>> getCompanyBookings(String token) {
        try {
            JsonNode response = restClient.get()
                    .uri("/api/booking/get/company")
                    .header("Cookie", "SESSION=" + token)
                    .retrieve()
                    .body(JsonNode.class);

            List<Map<String, Object>> bookings = new ArrayList<>();
            if (response != null && response.isArray()) {
                for (JsonNode booking : response) {
                    Map<String, Object> bookingMap = new java.util.HashMap<>();
                    if (booking.isObject()) {
                        booking.properties().forEach(entry -> {
                            String key = entry.getKey();
                            JsonNode value = entry.getValue();
                            if (value.isTextual()) {
                                bookingMap.put(key, value.asString());
                            } else if (value.isIntegralNumber()) {
                                bookingMap.put(key, value.asLong());
                            } else if (value.isNumber()) {
                                bookingMap.put(key, value.asDouble());
                            }
                        });
                    }
                    bookings.add(bookingMap);
                }
            }
            return bookings;
        } catch (RestClientException e) {
            return new ArrayList<>();
        }
    }

    public static long countBookedWorkers(List<Map<String, Object>> bookings) {
        return bookings.stream()
                .filter(booking -> booking.get("status") instanceof String status
                        && BOOKED_WORKER_STATUSES.contains(status))
                .map(booking -> booking.get("workerId"))
                .filter(Number.class::isInstance)
                .map(id -> ((Number) id).longValue())
                .distinct()
                .count();
    }

    public List<CompanyBooking> getCompanyBookingsForAnalytics(String token) {
        try {
            List<CompanyBooking> bookings = restClient.get()
                    .uri("/api/booking/get/company")
                    .header("Cookie", "SESSION=" + token)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (bookings != null) return bookings;
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Booking data is temporarily unavailable.", exception);
        }
        throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Booking data is temporarily unavailable.");
    }

    public List<CompletedBookingCost> getCompletedBookingCosts(String token) {
        try {
            List<CompletedBookingCost> costs = restClient.get()
                    .uri("/api/booking/company/completed-costs")
                    .header("Cookie", "SESSION=" + token)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (costs != null) return costs;
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Completed booking costs are temporarily unavailable.", exception);
        }
        throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Completed booking costs are temporarily unavailable.");
    }

    public record CompletedBookingCost(Long projectId, BigDecimal amount, LocalDate date) {
        public static Map<Long, BigDecimal> byProject(List<CompletedBookingCost> costs) {
            return costs.stream().collect(Collectors.toMap(
                    CompletedBookingCost::projectId, CompletedBookingCost::amount, BigDecimal::add));
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CompanyBooking(Long workerId, Long projectId, String status, LocalDateTime scheduledAt,
                                 LocalDateTime completedAt, BigDecimal price, String currency, BookedWorker worker) {
        public boolean isBooked() {
            return status != null && BOOKED_WORKER_STATUSES.contains(status);
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record BookedWorker(String firstName, String lastName, String profession, Double rating) {}

    public List<Map<String, Object>> getBookingStatistics() {
        try {
            JsonNode response = restClient.get()
                    .uri("/api/booking/getStatistics")
                    .retrieve()
                    .body(JsonNode.class);

            if (response != null) {
                List<Map<String, Object>> stats = new ArrayList<>();
                Map<String, Object> statMap = new java.util.HashMap<>();
                response.properties().forEach(entry -> {
                    statMap.put(entry.getKey(), entry.getValue().isTextual() ? entry.getValue().asString() : entry.getValue().asDouble());
                });
                stats.add(statMap);
                return stats;
            }
        } catch (RestClientException e) {
            // Ignore
        }
        return new ArrayList<>();
    }

    public Map<String, Object> getYearlyEarnings(int year) {
        try {
            JsonNode response = restClient.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/booking/admin/monthly-revenue").queryParam("year", year).build())
                    .retrieve()
                    .body(JsonNode.class);

            if (response != null) {
                Map<String, Object> result = new java.util.HashMap<>();
                response.properties().forEach(entry -> {
                    result.put(entry.getKey(), entry.getValue().isTextual() ? entry.getValue().asString() : entry.getValue().asDouble());
                });
                return result;
            }
        } catch (RestClientException e) {
            // Ignore
        }
        return Map.of();
    }
}
