package app.model;

public record UserStatsResponse(long totalUsers, long activeUsers, long bannedUsers, long newThisMonth) {}