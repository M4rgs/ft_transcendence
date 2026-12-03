package com.moqaf.customer.service.Customer;

import com.moqaf.customer.dto.Response.CustomerAccountSummary;
import com.moqaf.customer.dto.Response.CustomerProfileResponse;
import com.moqaf.customer.service.Client.BookingServiceClient;

import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.entity.Customer.CustomerAddresses;
import com.moqaf.customer.entity.Customer.CustomerPreferences;
import com.moqaf.customer.entity.Customer.CustomerStatus;

import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.repository.CustomerFavoriteRepository;
import com.moqaf.customer.repository.CustomerAddressesRepository;
import com.moqaf.customer.repository.CustomerPreferencesRepository;
import com.moqaf.customer.repository.CustomerStatusRepository;

import com.moqaf.customer.exception.CustomerNotFoundException;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;


@Service
@RequiredArgsConstructor
public class CustomerProfileService {

    private static final int MAX_COMPLETION_POINTS = 90;
    private static final int REQUIRED_COMPLETE_ADDRESSES = 3;

    private final CustomerRepository customerRepository;
    private final CustomerAddressesRepository customerAddressesRepository;
    private final CustomerPreferencesRepository customerPreferencesRepository;
    private final CustomerStatusRepository customerStatusRepository;

    private final BookingServiceClient bookingServiceClient;
    private final CustomerFavoriteRepository customerFavoriteRepository;

    public CustomerAccountSummary getAccountSummary(Long customerId, String sessionToken) {
        var bookings = bookingServiceClient.getCustomerBookings(sessionToken);
        long completed = 0;
        long cancelled = 0;
        long reviews = 0;
        BigDecimal spending = BigDecimal.ZERO;

        for (var booking : bookings) {
            if ("COMPLETED".equalsIgnoreCase(booking.status())) {
                completed++;
                if (booking.price() != null) {
                    spending = spending.add(BigDecimal.valueOf(booking.price()));
                }
            } else if ("CANCELLED".equalsIgnoreCase(booking.status())) {
                cancelled++;
            }

            if (booking.reviewRating() != null || (booking.reviewText() != null && !booking.reviewText().isBlank())) {
                reviews++;
            }
        }

        return new CustomerAccountSummary(bookings.size(), completed, cancelled, spending,
                customerFavoriteRepository.countByCustomer_CustomerId(customerId), reviews, "DH");
    }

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

        // Personal information: 40 points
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

        // Profile photo: 15 points
        if (customer.getPhoto() != null &&
            !customer.getPhoto().isBlank()) {
            completion += 15;
        }

        // Addresses: 20 points
        if (addresses != null && addresses.stream()
                .filter(address -> address.getCity() != null && !address.getCity().isBlank()
                        && address.getStreet() != null && !address.getStreet().isBlank())
                .count() >= REQUIRED_COMPLETE_ADDRESSES) {
            completion += 20;
        }

        // Preferences: 15 points
        if (preferences != null) {
            completion += 15;
        }

        return Math.round(completion * 100f / MAX_COMPLETION_POINTS);
    }
}
