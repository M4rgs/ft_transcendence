
package app.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class ProjectRequest {

    @NotBlank(message = "Project name is required")
    @Size(max = 100, message = "Project name cannot exceed 100 characters")
    private String name;

    @Size(max = 500, message = "Description cannot exceed 500 characters.")
    private String description;

    private String location;

    @NotBlank(message = "Project category is required")
    private String category;

    @NotBlank(message = "Project status is required")
    @Pattern(
        regexp = "PLANNING|IN_PROGRESS|COMPLETED",
        message = "Invalid project status"
    )
    private String status;

    @NotNull(message = "Project budget is required")
    @DecimalMin(value = "0.00", message = "Budget cannot be negative")
    @DecimalMax(value = "9999999999.99", message = "Maximum budget is 9,999,999,999.99 MAD.")
    private BigDecimal budget;

    @NotNull(message = "Project progress is required")
    @Min(value = 0, message = "Progress cannot be below 0")
    @Max(value = 100, message = "Progress cannot exceed 100")
    private Integer progress;

    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getLocation() { return location; }
    public String getCategory() { return category; }
    public String getStatus() { return status; }
    public BigDecimal getBudget() { return budget; }
    public Integer getProgress() { return progress; }

    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setLocation(String location) { this.location = location; }
    public void setCategory(String category) { this.category = category; }
    public void setStatus(String status) { this.status = status; }
    public void setBudget(BigDecimal budget) { this.budget = budget; }
    public void setProgress(Integer progress) { this.progress = progress; }
}
