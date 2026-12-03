package app.client;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Component
public class BookingClient {
    private final RestClient restClient;

    public BookingClient(
            @Value("${booking.service.url:http://booking-service:8888}")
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
                        booking.fields().forEachRemaining(entry -> {
                            String key = entry.getKey();
                            JsonNode value = entry.getValue();
                            bookingMap.put(key, value.isTextual() ? value.asText() : value.asDouble());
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

    public List<Map<String, Object>> getBookingStatistics() {
        try {
            JsonNode response = restClient.get()
                    .uri("/api/booking/getStatistics")
                    .retrieve()
                    .body(JsonNode.class);

            if (response != null) {
                List<Map<String, Object>> stats = new ArrayList<>();
                Map<String, Object> statMap = new java.util.HashMap<>();
                response.fields().forEachRemaining(entry -> {
                    statMap.put(entry.getKey(), entry.getValue().isTextual() ? entry.getValue().asText() : entry.getValue().asDouble());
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
                response.fields().forEachRemaining(entry -> {
                    result.put(entry.getKey(), entry.getValue().isTextual() ? entry.getValue().asText() : entry.getValue().asDouble());
                });
                return result;
            }
        } catch (RestClientException e) {
            // Ignore
        }
        return Map.of();
    }
}