package com.moqaf.customer.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;



@Configuration 
public class WorkersRestClientConfig {
    
    @Bean
    @Qualifier("workerRestClient")
    public RestClient workerRestClient(@Value("${worker.service.base-url}") String workerServiceBaseUrl) {
        return RestClient.create(workerServiceBaseUrl);
    }
}
