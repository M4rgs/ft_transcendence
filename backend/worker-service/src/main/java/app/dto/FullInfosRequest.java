package app.dto;

import java.util.List;

public record FullInfosRequest(Long id,
                                String firstName,
                                String lastName,
                                String phone,
                                String profession,
                                String primarySkills,
                                String location,
                                Boolean avaiable,
                                int experience,
                                int completedJobs,
                                double rating,
                                double minimumRate,
                                double maximumRate,
                                double emergencyPrice,
                                String verified,
                                String about,
                                String avatar,
                                double latitude,
                                double longitude,
                                List<SlotDto> availableSlots
) {}                            