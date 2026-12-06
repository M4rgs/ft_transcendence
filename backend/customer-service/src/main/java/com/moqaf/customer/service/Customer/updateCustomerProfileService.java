package com.moqaf.customer.service.Customer;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import jakarta.transaction.Transactional;


import org.springframework.stereotype.Service;




import com.moqaf.customer.dto.Request.UpdateCustomerProfileRequest;
import com.moqaf.customer.dto.Response.CustomerProfileResponse;
import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.entity.Customer.CustomerAddresses;
import com.moqaf.customer.entity.Customer.CustomerPreferences;
import com.moqaf.customer.exception.AddressLimitExceededException;
import com.moqaf.customer.exception.CustomerNotFoundException;
import com.moqaf.customer.repository.CustomerAddressesRepository;
import com.moqaf.customer.repository.CustomerPreferencesRepository;
import com.moqaf.customer.repository.CustomerRepository;
import lombok.AllArgsConstructor;


@Service 
@AllArgsConstructor 
public class updateCustomerProfileService {

    private final CustomerRepository customerRepository;
    private final CustomerAddressesRepository customerAddressesRepository;
    private final CustomerPreferencesRepository customerPreferencesRepository;
    private final CustomerProfileService customerProfileService;
    
    @Transactional
    public CustomerProfileResponse updateProfile( Long customerId, UpdateCustomerProfileRequest req) {


        Customer customer = customerRepository.findByIdForUpdate(customerId)
            .orElseThrow(() ->
                new CustomerNotFoundException("Customer was not found"));

        // 1. Update personal information
        var personalInfo = req.personalInfo();

        if (personalInfo.firstName() != null)
            customer.setFirstName(personalInfo.firstName());

        if (personalInfo.lastName() != null)
            customer.setLastName(personalInfo.lastName());

        if (personalInfo.phoneNumber() != null)
            customer.setPhoneNumber(personalInfo.phoneNumber());

        if (personalInfo.preferredLanguage() != null)
            customer.setPreferredLanguage(personalInfo.preferredLanguage());

        if (personalInfo.photo() != null)
            customer.setPhoto(personalInfo.photo());

        customerRepository.save(customer);

        // 2. Update addresses
        updateAddresses(customer, customerId, req.addresses());

        // 3. Update preferences
        updatePreferences(customerId, req.preferences());


        List<CustomerAddresses> addresses =
            customerAddressesRepository.findByCustomer_CustomerId(customerId);

         CustomerPreferences preferences =
            customerPreferencesRepository.findByCustomerId(customerId)
            .orElseThrow(() -> new IllegalStateException("Customer preferences not found")
        );

        if (preferences == null) {
            throw new IllegalStateException("Customer preferences not found");
        }

        customer.setProfileCompletion(
            customerProfileService.calculateProfileCompletion(customer, addresses, preferences)
        );

        // 4. Save customer
        customerRepository.save(customer);


        return customerProfileService.getProfile(customerId);
    }

    private void updatePreferences( Long customerId, UpdateCustomerProfileRequest.PreferencesRequest req ) {
        
        CustomerPreferences preferences =
            customerPreferencesRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new IllegalStateException("Customer preferences not found"));
        
        if (preferences == null) {
            throw new IllegalStateException("Customer preferences not found");
        }

        preferences.setEmailNotifications(req.emailNotifications());
        preferences.setBookingReminders(req.bookingReminders());
        preferences.setMessageNotifications(req.messageNotifications());
        preferences.setPromotionalNotifications(req.promotionalNotifications());
        preferences.setPreferredContactMethod(req.preferredContactMethod());

        customerPreferencesRepository.save(preferences);
    }

    private void updateAddresses( Customer customer, Long customerId, List<UpdateCustomerProfileRequest.AddressRequest> requestedAddresses ) {
        
        if (requestedAddresses == null) {
            throw new IllegalArgumentException("Addresses cannot be null");
        }

        if (requestedAddresses.stream().anyMatch(Objects::isNull)) {
            throw new IllegalArgumentException("Address cannot be null");
}
        
        if (requestedAddresses.size() > 3) {
            throw new AddressLimitExceededException(
                "A customer cannot have more than 3 addresses"
            );
        }

        long defaultCount = requestedAddresses.stream()
            .filter(address -> address.isDefault())
            .count();

        if (defaultCount > 1) {
            throw new IllegalArgumentException(
                "Only one address can be the default"
            );
        }

        List<CustomerAddresses> existingAddresses =
            customerAddressesRepository.findByCustomer_CustomerId(customerId);

        // Keep track of IDs submitted by the frontend
        Set<Long> submittedIds = new HashSet<>();

        for (var addressRequest : requestedAddresses) {

            CustomerAddresses address;

            if (addressRequest.id() == null) {
                // New address
                address = new CustomerAddresses();
                address.setCustomer(customer);
            } else {
                // Existing address: it must belong to this customer
                address = existingAddresses.stream()
                    .filter(a -> a.getId().equals(addressRequest.id()))
                    .findFirst()
                    .orElseThrow(() ->
                        new IllegalArgumentException(
                            "Address does not belong to this customer"
                        )
                    );

                if (!submittedIds.add(address.getId())) {
                    throw new IllegalArgumentException(
                        "Duplicate address ID: " + address.getId()
                    );
                }
            }

            address.setLabel(addressRequest.label());
            address.setCity(addressRequest.city());
            address.setNeighborhood(addressRequest.neighborhood());
            address.setStreet(addressRequest.street());
            address.setDefault(addressRequest.isDefault());

            customerAddressesRepository.save(address);
        }

        // Delete existing addresses that were removed from the submitted list
        List<CustomerAddresses> addressesToDelete =
            existingAddresses.stream()
                .filter(address -> !submittedIds.contains(address.getId()))
                .toList();

        customerAddressesRepository.deleteAll(addressesToDelete);
    }

}
