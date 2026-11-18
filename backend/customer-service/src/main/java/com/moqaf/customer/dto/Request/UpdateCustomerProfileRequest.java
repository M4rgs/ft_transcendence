package com.moqaf.customer.dto.Request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record UpdateCustomerProfileRequest(
    @Valid @NotNull PersonalInfoRequest personalInfo,
    @NotNull List<@Valid AddressRequest> addresses,
    @Valid @NotNull PreferencesRequest preferences
) {
    public record PersonalInfoRequest(
        String firstName,
        String lastName,
        String phoneNumber,
        String preferredLanguage,
        String photo
    ) {}

    public record AddressRequest(
        Long id,
        String label,
        String city,
        String neighborhood,
        String street,
        boolean isDefault
    ) {}

    public record PreferencesRequest(
        boolean emailNotifications,
        boolean bookingReminders,
        boolean messageNotifications,
        boolean promotionalNotifications,
        String preferredContactMethod
    ) {}
}