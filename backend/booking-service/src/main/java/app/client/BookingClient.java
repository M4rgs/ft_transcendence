package app.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import app.dto.WorkerInfo;
import app.dto.CustomerInfo;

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

    public CustomerInfo getCustomerInfo(Long customerId){
        String url  = "http://customer-service:8891/api/customer-booking/by-user-ids";
        return restTemplate.getForObject(url, CustomerInfo.class);
    }
}