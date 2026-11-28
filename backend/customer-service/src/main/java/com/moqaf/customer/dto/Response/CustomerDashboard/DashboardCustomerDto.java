package com.moqaf.customer.dto.Response.CustomerDashboard;

public record DashboardCustomerDto(
    Long id,
    String firstName,
    String lastName,
    String avatar,
    String city,
    String address
) {}