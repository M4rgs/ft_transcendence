package app.dto;

import java.math.BigDecimal;

public record AdminBookingKpiResponse(
    Long totalBookings,
    Long completedBookings,
    Double completionRate,
    Double cancellationRate,
    BigDecimal averageBookingValue,
    BigDecimal platformRevenue,
    String currency,
    Long thisMonth,
    Long previousMonth,
    Double monthlyGrowthPercentage
) {}
