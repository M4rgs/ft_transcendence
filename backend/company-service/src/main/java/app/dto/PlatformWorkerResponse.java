package app.dto;

public class PlatformWorkerResponse {
    private final Long id;
    private final String firstName;
    private final String lastName;
    private final String profession;
    private final Double rating;
    private final Integer completedJobs;
    private final Boolean avaiable;
    private final String avatar;

    public PlatformWorkerResponse(Long id, String firstName, String lastName,
            String profession, Double rating, Integer completedJobs,
            Boolean avaiable, String avatar) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.profession = profession;
        this.rating = rating;
        this.completedJobs = completedJobs;
        this.avaiable = avaiable;
        this.avatar = avatar;
    }

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getProfession() { return profession; }
    public Double getRating() { return rating; }
    public Integer getCompletedJobs() { return completedJobs; }
    public Boolean getAvaiable() { return avaiable; }
    public String getAvatar() { return avatar; }
}
