package app.dto;
import java.time.LocalDate;

public record InfromationsRequest(String firstName,
                                String lastName,
                                String phone,
                                String email,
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
                                LocalDate createdAt,
                                Boolean avaiable,
                                int reliability
                                ) {}