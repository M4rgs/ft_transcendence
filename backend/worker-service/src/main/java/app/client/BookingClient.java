package app.client;
import org.springframework.web.client.RestTemplate;
import java.util.List;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import app.dto.BookingResponse;


@Component
public class BookingClient {

    private final RestTemplate restTemplate = new RestTemplate();
    public List<BookingResponse> getBookingsByWorker(String token) {
        String url = "http://booking-service:8893/api/booking/get/worker";

        HttpHeaders headers = new HttpHeaders();
        headers.add("Cookie", "SESSION=" + token);

        HttpEntity<Void> request = new HttpEntity<>(headers);

        ResponseEntity<List<BookingResponse>> response = restTemplate.exchange(
            url,
            HttpMethod.GET,
            request,
            new ParameterizedTypeReference<List<BookingResponse>>() {}
        );

        return response.getBody();
    }

    
    
}

