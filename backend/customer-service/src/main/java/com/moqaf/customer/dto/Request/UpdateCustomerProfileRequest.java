package com.moqaf.customer.dto.Request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record UpdateCustomerProfileRequest(
    @Valid @NotNull PersonalInfoRequest personalInfo,
    @NotNull List<@NotNull @Valid AddressRequest> addresses,
    @Valid @NotNull PreferencesRequest preferences
) {
    public record PersonalInfoRequest(
        String firstName,
        String lastName,
        String phoneNumber,
        String preferredLanguage
    ) {}

    public record AddressRequest(
        Long id,
        @NotBlank String label,
        @NotBlank String city,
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