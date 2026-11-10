package app.dto;

public record InfromationsRequest(String firstName,
                                String lastName,
                                String phone,
                                String profession, 
                                String primarySkills, 
                                String location, 
                                int experience, 
                                int completedJobs,
                                double rating,
                                double minimumRate,
                                double maximumRate,
                                double emergencyPrice,
                                String verified,
                                String about,
                                String avatar,
                                LocalDateTime createdAt
                                ) {}