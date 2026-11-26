package app.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import app.dto.WorkerInfo;
import app.dto.CustomerInfo;
import java.util.List;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;

@Component
public class BookingClient {

    private final RestTemplate restTemplate = new RestTemplate();

    public Boolean checkWorkerExists(Long workerId) {
        String url = "http://worker-service:8889/api/worker/check/exists?workerId=" + workerId;
        return restTemplate.getForObject(url, Boolean.class);
    }

    public Boolean checkSlotAvailability(Long workerId, String date, String time) {
        String url = "http://worker-service:8889/api/worker/check/slot?workerId=" + workerId + "&date=" + date + "&time=" + time;
        return restTemplate.getForObject(url, Boolean.class);
    }

    public void addWorkerEarnings(Long workerId, double amount) {
        String url = "http://worker-service:8889/api/worker/internal/addEarnings?workerId=" + workerId + "&amount=" + amount;
        restTemplate.postForObject(url, null, Void.class);
    }

    public WorkerInfo getWorkerInfo(Long workerId) {
        String url = "http://worker-service:8889/api/worker/profile/fullinfos/" + workerId;
        return restTemplate.getForObject(url, WorkerInfo.class);
    }

    public List<CustomerInfo> getCustomerInfo(List<Long> userIds) {
        String url = "http://customer-service:8891/api/customer-booking/by-user-ids";

        HttpEntity<List<Long>> request = new HttpEntity<>(userIds);

        return restTemplate.exchange(
            url,
            HttpMethod.POST,
            request,
            new ParameterizedTypeReference<List<CustomerInfo>>() {}
        ).getBody();
    }

    public void updateRating(Long workerId, Double rating) {
        String url = "http://worker-service:8889/api/worker/rating/" + workerId +"?rating=" + rating;
        restTemplate.getForObject(url, WorkerInfo.class);

    }
}