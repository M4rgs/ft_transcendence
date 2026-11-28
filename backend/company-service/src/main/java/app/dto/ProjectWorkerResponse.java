package app.dto;

import app.entity.ProjectWorker;
import java.time.LocalDateTime;

public class ProjectWorkerResponse {
    private final Long id;
    private final Long projectId;
    private final Long workerId;
    private final LocalDateTime hiredAt;

    private final String firstName;
    private final String lastName;
    private final String profession;
    private final Double rating;
    private final Integer completedJobs;
    private final Boolean avaiable;
    private final String avatar;

    public ProjectWorkerResponse(
            ProjectWorker assignment,
            PlatformWorkerResponse worker) {

        this.id = assignment.getId();
        this.projectId = assignment.getProjectId();
        this.workerId = assignment.getWorkerId();
        this.hiredAt = assignment.getHiredAt();

        this.firstName = worker != null ? worker.getFirstName() : null;
        this.lastName = worker != null ? worker.getLastName() : null;
        this.profession = worker != null ? worker.getProfession() : null;
        this.rating = worker != null ? worker.getRating() : null;
        this.completedJobs = worker != null ? worker.getCompletedJobs() : null;
        this.avaiable = worker != null ? worker.getAvaiable() : null;
        this.avatar = worker != null ? worker.getAvatar() : null;
    }

    public Long getId() { return id; }
    public Long getProjectId() { return projectId; }
    public Long getWorkerId() { return workerId; }
    public LocalDateTime getHiredAt() { return hiredAt; }

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getProfession() { return profession; }
    public Double getRating() { return rating; }
    public Integer getCompletedJobs() { return completedJobs; }
    public Boolean getAvaiable() { return avaiable; }
    public String getAvatar() { return avatar; }
}