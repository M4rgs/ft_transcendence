package app.config;
import org.springframework.web.client.RestClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;


@Configuration
public class RestClientConfig {
    @Bean
    public RestClient authClient(@Value("${auth.service.base-url}") String authBaseUrl)
    {
        return RestClient.create(authBaseUrl);
    }
    @Bean
    public RestClient workerClient(@Value("${worker.service.base-url}") String workerBaseUrl)
    {
        return RestClient.create(workerBaseUrl);
    }
    @Bean
    public RestClient customerClient(@Value("${customer.service.base-url}") String customerBaseUrl)
    {
        return RestClient.create(customerBaseUrl);
    }
    @Bean
    public RestClient bookingClient(
            @Value("${booking.service.base-url}") String bookingBaseUrl) {
        return RestClient.create(bookingBaseUrl);
    }
    @Bean
    public RestClient companyClient(
            @Value("${company.service.base-url}") String companyBaseUrl) {
        return RestClient.create(companyBaseUrl);
    }


}
