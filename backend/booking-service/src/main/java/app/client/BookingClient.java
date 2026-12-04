
package app.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.server.ResponseStatusException;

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

        try {
            return restTemplate.getForObject(url, Boolean.class);

        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable", e
            );
        }
    }

    public Boolean checkSlotAvailability(Long workerId, String date, String time) {
        String url = "http://worker-service:8889/api/worker/check/slot?workerId="
            + workerId + "&date=" + date + "&time=" + time;

        try {
            return restTemplate.getForObject(url, Boolean.class);

        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable", e
            );
        }
    }

    public void addWorkerEarnings(Long workerId, double amount) {
        String url = "http://worker-service:8889/api/worker/profile/internal/addEarnings?workerId="
            + workerId + "&amount=" + amount;

        try {
            restTemplate.postForObject(url, null, Void.class);

        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable", e
            );
        }
    }

    public void updateWorkerReliability(Long workerId, List<String> bookingStatuses) {
        String url = "http://worker-service:8889/api/worker/profile/internal/reliability?workerId="
            + workerId;

        try {
            restTemplate.postForObject(url, bookingStatuses, Void.class);

        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable", e
            );
        }
    }

    public WorkerInfo getWorkerInfo(Long workerId) {
        String url = "http://worker-service:8889/api/worker/profile/fullinfos/" + workerId;

        try {
            return restTemplate.getForObject(url, WorkerInfo.class);

        } catch (RestClientResponseException e) {

            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return null;
            }

            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable", e
            );
        }
    }

    public List<CustomerInfo> getCustomerInfo(List<Long> userIds) {
        String url = "http://customer-service:8891/api/customer-booking/by-user-ids";

        HttpEntity<List<Long>> request = new HttpEntity<>(userIds);

        try {
            return restTemplate.exchange(
                url,
                HttpMethod.POST,
                request,
                new ParameterizedTypeReference<List<CustomerInfo>>() {}
            ).getBody();

        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Customer Service is currently unavailable", e
            );
        }
    }

    public void updateRating(Long workerId, Double rating) {
        String url = "http://worker-service:8889/api/worker/rating/"
            + workerId + "?rating=" + rating;
    
        try {
            restTemplate.put(url, null);
    
        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );
    
        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Worker Service is currently unavailable", e
            );
        }
    }
}
