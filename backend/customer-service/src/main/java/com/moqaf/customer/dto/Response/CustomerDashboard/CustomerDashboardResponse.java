package com.moqaf.customer.dto.Response.CustomerDashboard;

import java.util.List;

public record CustomerDashboardResponse(
    DashboardCustomerDto customer,
    DashboardStatisticsDto statistics,
    DashboardBookingDto upcomingBooking,
    List<DashboardBookingDto> recentBookings,
    List<DashboardActivityDto> recentActivity
) {}