
package app.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.server.ResponseStatusException;

import app.dto.WorkerInfo;
import app.dto.CustomerInfo;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

@Component
public class BookingClient {

    private static final Logger logger = LoggerFactory.getLogger(BookingClient.class);
    private final RestClient restClient = RestClient.create();

    @Value("${company.service.url:http://company-service:8892}")
    private String companyServiceUrl;

    public CompanyProject getCompanyProject(Long projectId, String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.COOKIE, "SESSION=" + token);
        try {
            return restClient.get()
                .uri(companyServiceUrl + "/api/company/projects/{id}", projectId)
                .headers(httpHeaders -> httpHeaders.putAll(headers))
                .retrieve()
                .body(CompanyProject.class);

        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode() == HttpStatus.NOT_FOUND) return null;
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Project verification is temporarily unavailable.", exception);
        } catch (ResourceAccessException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Project verification is temporarily unavailable.", exception);
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CompanyProject(String status, LocalDateTime archivedAt) {}

    public Map<Long, String> getCompanyNames(List<Long> companyIds) {
        if (companyIds.isEmpty()) {
            return Map.of();
        }
        try {
            var response = restClient.post()
                    .uri(companyServiceUrl + "/api/company/admin/companies/by-user-ids")
                    .body(Map.of("userIds", companyIds))
                    .retrieve()
                    .body(CompanyBatch.class);
            if (response == null || response.companies() == null) {
                return Map.of();
            }
            return response.companies().stream()
                    .filter(company -> company.name() != null && !company.name().isBlank())
                    .collect(Collectors.toMap(CompanyIdentity::userId, CompanyIdentity::name));
        } catch (RestClientException exception) {
            logger.warn("Company names are unavailable for the admin booking list", exception);
            return Map.of();
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record CompanyBatch(List<CompanyIdentity> companies) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record CompanyIdentity(Long userId, String name) {}

    public Map<Long, String> getCustomerNames(List<Long> customerIds) {
        if (customerIds.isEmpty()) {
            return Map.of();
        }
        try {
            var customers = getCustomerInfo(customerIds);
            return customers == null ? Map.of() : customers.stream()
                    .collect(Collectors.toMap(CustomerInfo::userId,
                            customer -> fullName(customer.firstname(), customer.lastname())));
        } catch (ResponseStatusException | RestClientException exception) {
            logger.warn("Customer names are unavailable for the admin booking list", exception);
            return Map.of();
        }
    }

    public Map<Long, String> getWorkerNames(List<Long> workerIds) {
        if (workerIds.isEmpty()) {
            return Map.of();
        }
        try {
            var workers = restClient.post()
                    .uri("http://worker-service:8889/api/worker/getWorkersByIds")
                    .body(Map.of("userIds", workerIds))
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<WorkerIdentity>>() {});
            return workers == null ? Map.of() : workers.stream()
                    .collect(Collectors.toMap(WorkerIdentity::id,
                            worker -> fullName(worker.firstName(), worker.lastName())));
        } catch (RestClientException exception) {
            logger.warn("Worker names are unavailable for the admin booking list", exception);
            return Map.of();
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record WorkerIdentity(Long id, String firstName, String lastName) {}

    private String fullName(String firstName, String lastName) {
        return Stream.of(firstName, lastName)
                .filter(Objects::nonNull)
                .map(String::strip)
                .filter(part -> !part.isEmpty())
                .collect(Collectors.joining(" "));
    }

    public Boolean checkWorkerExists(Long workerId) {
        String url = "http://worker-service:8889/api/worker/check/exists?workerId=" + workerId;

        try {
            return restClient.get()
                .uri(url)
                .retrieve()
                .body(Boolean.class);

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
        String url = "http://worker-service:8889/api/worker/check/slot?workerId=" + workerId + "&date=" + date + "&time=" + time;

        try {
            return restClient.get().uri(url).retrieve().body(Boolean.class);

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
        String url = "http://worker-service:8889/api/worker/profile/internal/addEarnings?workerId=" + workerId + "&amount=" + amount;

        try {
            restClient.post().uri(url).retrieve().toBodilessEntity();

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
        String url = "http://worker-service:8889/api/worker/profile/internal/reliability?workerId=" + workerId;

        try {
            restClient.post().uri(url).body(bookingStatuses).retrieve().toBodilessEntity();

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
            return restClient.get().uri(url).retrieve().body(WorkerInfo.class);

        } catch (RestClientResponseException e) {

            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return null;
            }

            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Worker Service is currently unavailable", e);
        }
    }

    public List<CustomerInfo> getCustomerInfo(List<Long> userIds) {
        String url = "http://customer-service:8891/api/customer-booking/by-user-ids";
        try {
            return restClient.post().uri(url).body(userIds).retrieve().body(new ParameterizedTypeReference<List<CustomerInfo>>() {});

        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );

        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Customer Service is currently unavailable", e);
        }
    }

    public void updateRating(Long workerId, Double rating) {
        String url = "http://worker-service:8889/api/worker/rating/" + workerId + "?rating=" + rating;
    
        try {
            restClient.put().uri(url).retrieve().toBodilessEntity();
    
        } catch (RestClientResponseException e) {
            throw new ResponseStatusException(
                e.getStatusCode(), e.getResponseBodyAsString(), e
            );
    
        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Worker Service is currently unavailable", e);
        }
    }
}
