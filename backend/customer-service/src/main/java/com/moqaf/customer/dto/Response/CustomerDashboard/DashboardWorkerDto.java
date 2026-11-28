package com.moqaf.customer.dto.Response.CustomerDashboard;

public record DashboardWorkerDto(
    Long id,
    String firstName,
    String lastName,
    String name,
    String avatar,
    String profession,
    double rating,
    double reliability,
    double distance,
    boolean available
) {}