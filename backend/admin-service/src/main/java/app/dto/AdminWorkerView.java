package app.dto;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonAlias;

public record AdminWorkerView(
    Long id,
    String firstName,
    String lastName,
    String email,
    String phone,
    String avatar,
    String profession,
    String location,
    double rating,
    int completedJobs,
    String verified,

    @JsonAlias("avaiable")
    Boolean available,

    int experience,
    String primarySkills,
    LocalDate createdAt
) {}
