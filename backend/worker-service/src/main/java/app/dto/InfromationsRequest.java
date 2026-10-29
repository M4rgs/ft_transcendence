package app.dto;

public record InfromationsRequest(String firstName,
                                String lastName,
                                String phone,
                                String profession, 
                                String skills, 
                                String location, 
                                int experienceTime, 
                                int completedJobs,
                                double rating,
                                double startingPrice,
                                double hourlyPrice,
                                double emergencyPrice,
                                Boolean verified) {}