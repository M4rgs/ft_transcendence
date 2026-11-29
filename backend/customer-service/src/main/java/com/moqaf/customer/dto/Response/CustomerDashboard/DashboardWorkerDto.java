package com.moqaf.customer.dto.Response.CustomerDashboard;

public record DashboardWorkerDto(
   Long id,
    String firstName,
    String lastName,
    String name,
    String avatar,
    String profession,
    Double rating,
    Double reliability,
    Double distance,
    boolean available
) {}