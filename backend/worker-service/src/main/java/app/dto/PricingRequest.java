package app.dto;

public record PricingRequest(double minimumRate, double maximumRate, double emergencyPrice) {
    
}