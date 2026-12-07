package app.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record AdminCustomerView(
    Long userId,
    PersonalInfo personalInfo,
    List<AddressInfo> addresses,
    PreferencesInfo preferencesInfo,
    StatsInfo statsInfo,
    int profileCompletion
) {
    public record PersonalInfo(
        String firstName,
        String lastName,
        String email,
        String phone,
        String photo,
        String photoAdmin,
        String preferredLanguage,
        boolean verified,
        LocalDate memberSince
    ) {}

    public record AddressInfo(
        Long id,
        String label,
        String city,
        String neighborhood,
        String street,
        boolean isDefault
    ) {}

    public record PreferencesInfo(
        boolean emailNotifications,
        boolean bookingReminders,
        boolean messageNotifications,
        boolean promotionalNotifications,
        String preferredContactMethod
    ) {}

    public record StatsInfo(
        Long totalBookings,
        Long completedBookings,
        Long cancelledBookings,
        BigDecimal totalSpending,
        Long favorites,
        Long reviews,
        String currency
    ) {}
}
