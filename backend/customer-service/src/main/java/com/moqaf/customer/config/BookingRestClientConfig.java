package com.moqaf.customer.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;



@Configuration 
public class BookingRestClientConfig {
    
    @Bean
    @Qualifier("bookingRestClient")
    public RestClient  bookingRestClient(@Value("${booking.service.base-url}") String bookingServiceBaseUrl) {
        return RestClient.create(bookingServiceBaseUrl);
    }
}
