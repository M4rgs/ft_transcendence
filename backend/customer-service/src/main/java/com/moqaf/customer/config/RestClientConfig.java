package com.moqaf.customer.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.beans.factory.annotation.Value;


@Configuration 
public class RestClientConfig {
    
    @Bean 
    public RestClient restTemplate(@Value("${worker.service.base-url}") String workerServiceBaseUrl) {
        return RestClient.create(workerServiceBaseUrl);
    }
}
