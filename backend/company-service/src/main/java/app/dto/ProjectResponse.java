
package app.dto;

import app.entity.Project;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProjectResponse {

    private Long id;
    private String name;
    private String description;
    private String location;
    private String category;
    private String status;
    private BigDecimal budget;
    private final BigDecimal spent;
    private final BigDecimal bookingSpent;
    private final BigDecimal remainingBudget;
    private Integer progress;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime archivedAt;

    public ProjectResponse(Project project, BigDecimal manualExpenses, BigDecimal bookingSpent) {
        this.id = project.getId();
        this.name = project.getName();
        this.description = project.getDescription();
        this.location = project.getLocation();
        this.category = project.getCategory();
        this.bookingSpent = bookingSpent;
        this.spent = manualExpenses.add(bookingSpent);
        this.status = "PLANNING".equals(project.getStatus()) && spent.signum() > 0
                ? "IN_PROGRESS"
                : project.getStatus();
        this.budget = project.getBudget();
        this.remainingBudget = budget.subtract(spent);
        this.progress = project.getProgress();
        this.createdAt = project.getCreatedAt();
        this.updatedAt = project.getUpdatedAt();
        this.archivedAt = project.getArchivedAt();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getLocation() { return location; }
    public String getCategory() { return category; }
    public String getStatus() { return status; }
    public BigDecimal getBudget() { return budget; }
    public BigDecimal getSpent() { return spent; }
    public BigDecimal getBookingSpent() { return bookingSpent; }
    public BigDecimal getRemainingBudget() { return remainingBudget; }
    public Integer getProgress() { return progress; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public LocalDateTime getArchivedAt() { return archivedAt; }
}
