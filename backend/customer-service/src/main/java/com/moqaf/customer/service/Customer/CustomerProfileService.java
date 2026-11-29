package com.moqaf.customer.service.Customer;

import com.moqaf.customer.dto.Response.CustomerProfileResponse;

import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.entity.Customer.CustomerAddresses;
import com.moqaf.customer.entity.Customer.CustomerPreferences;
import com.moqaf.customer.entity.Customer.CustomerStatus;

import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.repository.CustomerAddressesRepository;
import com.moqaf.customer.repository.CustomerPreferencesRepository;
import com.moqaf.customer.repository.CustomerStatusRepository;

import com.moqaf.customer.exception.CustomerNotFoundException;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
public class CustomerProfileService {

    private final CustomerRepository customerRepository;
    private final CustomerAddressesRepository customerAddressesRepository;
    private final CustomerPreferencesRepository customerPreferencesRepository;
    private final CustomerStatusRepository customerStatusRepository;

    @Transactional
    public CustomerProfileResponse getProfile(Long customerId) {

        Customer customer = customerRepository.findById(customerId)
            .orElseThrow(() ->
                new CustomerNotFoundException("Customer was not found")
            );

        List<CustomerAddresses> customerAddresses =
            customerAddressesRepository.findByCustomer_CustomerId(customerId);

        CustomerPreferences preferences =
            customerPreferencesRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new IllegalStateException("Customer preferences not found"));

        if (preferences == null) {
            preferences = new CustomerPreferences();
            preferences.setCustomerId(customerId);
            preferences.setEmailNotifications(true);
            preferences.setBookingReminders(true);
            preferences.setMessageNotifications(true);
            preferences.setPromotionalNotifications(false);
            preferences.setPreferredContactMethod("WhatsApp & in-app messages");
            preferences = customerPreferencesRepository.save(preferences);
        }

        CustomerPreferences finalPreferences = preferences;
        CustomerStatus status =
            customerStatusRepository.findById(customerId)
                .orElseGet(() -> {
                    CustomerStatus newStatus = new CustomerStatus();
                    newStatus.setId(customerId);
                    newStatus.setTotalBookings(0L);
                    newStatus.setCompletedBookings(0L);
                    newStatus.setCancelledBookings(0L);
                    newStatus.setTotalSpending(0L);
                    newStatus.setFavorites(0L);
                    newStatus.setReviews(0L);
                    newStatus.setStatus("DH");
                    return customerStatusRepository.save(newStatus);
                });

        List<CustomerProfileResponse.AddressInfo> addresses =
            customerAddresses.stream()
                .map(address -> new CustomerProfileResponse.AddressInfo(
                    address.getId(),
                    address.getLabel(),
                    address.getCity(),
                    address.getNeighborhood(),
                    address.getStreet(),
                    address.isDefault()
                ))
                .toList();

        int completion = calculateProfileCompletion(
            customer,
            customerAddresses,
            finalPreferences
        );

        customer.setProfileCompletion(completion);
        customerRepository.save(customer);

        return new CustomerProfileResponse(
            customer.getCustomerId(),

            new CustomerProfileResponse.PersonalInfo(
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail(),
                customer.getPhoneNumber(),
                customer.getPhoto(),
                customer.getPhotoAdmin(),
                customer.getPreferredLanguage(),
                customer.getVerified() != null ? customer.getVerified() : true,
                customer.getMemberSince()
            ),

            addresses,

            new CustomerProfileResponse.PreferencesInfo(
                finalPreferences.isEmailNotifications(),
                finalPreferences.isBookingReminders(),
                finalPreferences.isMessageNotifications(),
                finalPreferences.isPromotionalNotifications(),
                finalPreferences.getPreferredContactMethod()
            ),

            new CustomerProfileResponse.StatsInfo(
                status.getTotalBookings(),
                status.getCompletedBookings(),
                status.getCancelledBookings(),
                status.getTotalSpending(),
                status.getFavorites(),
                status.getReviews(),
                status.getStatus() != null ? status.getStatus() : "DH"
            ),

            completion
        );
    }


    public int calculateProfileCompletion(Customer customer, List<CustomerAddresses> addresses, CustomerPreferences preferences ){
        
        
        int completion = 0;

        // Personal information: 40%
        if (customer.getFirstName() != null &&
            !customer.getFirstName().isBlank()) {
            completion += 10;
        }

        if (customer.getLastName() != null &&
            !customer.getLastName().isBlank()) {
            completion += 10;
        }

        if (customer.getPhoneNumber() != null &&
            !customer.getPhoneNumber().isBlank()) {
            completion += 15;
        }

        if (customer.getPreferredLanguage() != null &&
            !customer.getPreferredLanguage().isBlank()) {
            completion += 5;
        }

        // Profile photo: 15%
        if (customer.getPhoto() != null &&
            !customer.getPhoto().isBlank()) {
            completion += 15;
        }

        // Addresses: 20%
        if (addresses != null && !addresses.isEmpty()) {
            completion += 20;
        }

        // Preferences: 15%
        if (preferences != null) {
            completion += 15;
        }

        return completion;
    }
}
