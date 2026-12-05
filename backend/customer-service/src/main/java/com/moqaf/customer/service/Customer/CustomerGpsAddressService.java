package com.moqaf.customer.service.Customer;

import java.net.URI;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.moqaf.customer.entity.Customer.CustomerAddresses;
import com.moqaf.customer.exception.CustomerNotFoundException;
import com.moqaf.customer.repository.CustomerAddressesRepository;
import com.moqaf.customer.repository.CustomerRepository;

import jakarta.transaction.Transactional;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

@Service
public class CustomerGpsAddressService {

    private static final Logger log = LoggerFactory.getLogger(CustomerGpsAddressService.class);

    private final CustomerRepository customers;
    private final CustomerAddressesRepository addresses;
    private final String reverseUrl;
    private final RestClient geocoder;

    public CustomerGpsAddressService(CustomerRepository customers, CustomerAddressesRepository addresses,
            @Value("${CUSTOMER_REVERSE_GEOCODER_URL:}") String reverseUrl) {
        this.customers = customers;
        this.addresses = addresses;
        this.reverseUrl = reverseUrl;
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(2000);
        requestFactory.setReadTimeout(4000);
        this.geocoder = RestClient.builder()
                .requestFactory(requestFactory)
                .defaultHeader(HttpHeaders.USER_AGENT, "MOQAF-Customer-Service/1.0")
                .build();
    }

    public record Coordinates(
            @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
            @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record ReverseResult(Map<String, String> address) {}

    @Transactional
    public void saveFirstAddress(Long customerId, Coordinates coordinates) {
        var customer = customers.findByIdForUpdate(customerId)
                .orElseThrow(() -> new CustomerNotFoundException("Customer was not found"));

        if (addresses.countByCustomer_CustomerId(customerId) > 0) {
            return;
        }

        Map<String, String> fields = reverseGeocode(coordinates);
        String city = firstValue(fields, "city", "town", "village", "municipality", "hamlet");
        String road = firstValue(fields, "road", "pedestrian", "residential", "street");
        if (city.isBlank() || road.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.UNPROCESSABLE_CONTENT,
                "No street address found"
            );
        }

        var address = new CustomerAddresses();
        address.setCustomer(customer);
        address.setLabel("GPS address");
        address.setCity(city);
        address.setNeighborhood(firstValue(fields, "neighbourhood", "suburb", "city_district", "quarter"));
        address.setStreet((firstValue(fields, "house_number") + " " + road).strip());
        address.setDefault(true);
        addresses.save(address);
    }

    private Map<String, String> reverseGeocode(Coordinates coordinates) {
        if (reverseUrl.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "GPS address service is unavailable. Please enter your address manually."
            );
        }

        URI uri = UriComponentsBuilder.fromUriString(reverseUrl)
                .queryParam("lat", coordinates.latitude())
                .queryParam("lon", coordinates.longitude())
                .queryParam("format", "jsonv2")
                .queryParam("zoom", 18)
                .queryParam("addressdetails", 1)
                .build().toUri();

        try {
            ReverseResult result = geocoder.get().uri(uri).accept(MediaType.APPLICATION_JSON).retrieve().body(ReverseResult.class);
            return result != null && result.address() != null ? result.address() : Map.of();
        } catch (HttpClientErrorException.NotFound error) {
            return Map.of();
        } catch (RestClientResponseException error) {
            log.warn("Reverse geocoder returned HTTP {}", error.getStatusCode().value());
        } catch (RestClientException error) {
            log.warn("Reverse geocoder request failed ({})", error.getClass().getSimpleName());
        }
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Unable to retrieve address from GPS coordinates. Please enter your address manually."
        );
    }

    private static String firstValue(Map<String, String> fields, String... keys) {
        for (String key : keys) {
            String value = fields.get(key);
            if (value != null && !value.isBlank()) {
                return value.strip();
            }
        }
        return "";
    }
}
