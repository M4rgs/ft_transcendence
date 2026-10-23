package app.dto;

public record InfromationsRequest(String profession, 
                                String skills, 
                                String location, 
                                int experienceTime, 
                                int completedJobs,
                                double rating,
                                double startingPrice,
                                double hourlyPrice,
                                double emergencyPrice,
                                Boolean verified) {}