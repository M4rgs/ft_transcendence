package com.moqaf.customer.dto.Response.CustomerDashboard;


import java.time.LocalDateTime;

public record DashboardActivityDto(
    Long id,
    String type,
    String title,
    String description,
    Long workerId,
    LocalDateTime createdAt
) {}