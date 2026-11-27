package app.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "project_workers",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_project_worker",
        columnNames = {"project_id", "worker_id"}
    ),
    indexes = {
        @Index(name = "idx_project_workers_company", columnList = "company_id"),
        @Index(name = "idx_project_workers_project", columnList = "project_id")
    }
)
public class ProjectWorker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Long companyId;

    @Column(name = "project_id", nullable = false)
    private Long projectId;

    @Column(name = "worker_id", nullable = false)
    private Long workerId;

    @Column(name = "hired_at", nullable = false)
    private LocalDateTime hiredAt;

    public ProjectWorker() {}

    public ProjectWorker(Long companyId, Long projectId, Long workerId) {
        this.companyId = companyId;
        this.projectId = projectId;
        this.workerId = workerId;
    }

    @PrePersist
    protected void onCreate() {
        if (hiredAt == null) hiredAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Long getCompanyId() { return companyId; }
    public Long getProjectId() { return projectId; }
    public Long getWorkerId() { return workerId; }
    public LocalDateTime getHiredAt() { return hiredAt; }
}
