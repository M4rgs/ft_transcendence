// package app.client;

// import app.dto.CustomerInfo;
// import java.util.List;
// import org.springframework.stereotype.Component;
// import org.springframework.web.client.RestTemplate;

// @Component
// public class CustomerClient {
//     private final RestTemplate restTemplate = new RestTemplate();

//     public List<CustomerInfo> getCustomersByUserIds(List<Long> userIds) {

//         ResponseEntity<List<CustomerInfo>> response = restTemplate.exchange(
//             "http://customer-service:8891/api/customer/by-user-ids",
//             HttpMethod.POST,
//             new HttpEntity<>(userIds),
//             new ParameterizedTypeReference<List<CustomerInfo>>() {}
//         );
//         return response.getBody();
//     }
// }