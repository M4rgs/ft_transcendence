
package app.controller;

import app.client.BookingClient;
import app.client.BookingClient.CompletedBookingCost;
import app.dto.ProjectRequest;
import app.dto.ProjectResponse;
import app.entity.Project;
import app.repository.ProjectExpenseRepository;
import app.service.JwtService;
import app.service.ProjectService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/company/projects")
public class ProjectController {

    private final ProjectService projectService;
    private final JwtService jwtService;
    private final ProjectExpenseRepository expenseRepository;
    private final BookingClient bookingClient;

    public ProjectController(
            ProjectService projectService,
            JwtService jwtService,
            ProjectExpenseRepository expenseRepository,
            BookingClient bookingClient) {
        this.projectService = projectService;
        this.jwtService = jwtService;
        this.expenseRepository = expenseRepository;
        this.bookingClient = bookingClient;
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleProjectFailure(ResponseStatusException error) {
        return ResponseEntity.status(error.getStatusCode()).body(Map.of("message",
                java.util.Objects.requireNonNullElse(error.getReason(), "The project request could not be completed.")));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleInvalidProject(MethodArgumentNotValidException error) {
        var fieldError = error.getBindingResult().getFieldError("budget");
        if (fieldError == null) {
            fieldError = error.getBindingResult().getFieldError("description");
        }
        String message = fieldError == null
                ? "Invalid project information. Please check your fields."
                : fieldError.getDefaultMessage();
        return ResponseEntity.badRequest().body(Map.of("message", message));
    }

    private ResponseEntity<Void> validateCompany(String token) {
        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return null;
    }

    private Long getCompanyId(String token) {
        return Long.parseLong(jwtService.getUserId(token));
    }

    @PostMapping
    public ResponseEntity<?> createProject(
            @CookieValue(value = "SESSION", required = false) String token,
            @Valid @RequestBody ProjectRequest request) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        Long companyId = getCompanyId(token);

        try {
            ProjectResponse response = new ProjectResponse(
                    projectService.createProject(companyId, request), BigDecimal.ZERO, BigDecimal.ZERO);

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<?> getMyProjects(
            @CookieValue(value = "SESSION", required = false) String token) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        Long companyId = getCompanyId(token);

        var spending = expenseRepository.spendingByProject(companyId);
        var bookingSpending = CompletedBookingCost.byProject(bookingClient.getCompletedBookingCosts(token));
        List<ProjectResponse> projects = projectService
                .getCompanyProjects(companyId)
                .stream()
                .map(project -> new ProjectResponse(project,
                        spending.getOrDefault(project.getId(), BigDecimal.ZERO),
                        bookingSpending.getOrDefault(project.getId(), BigDecimal.ZERO)))
                .toList();

        return ResponseEntity.ok(projects);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProject(
            @CookieValue(value = "SESSION", required = false) String token,
            @PathVariable Long id) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        Long companyId = getCompanyId(token);

        return projectService.getProject(id, companyId)
                .map(project -> ResponseEntity.ok(withSpending(project,
                        CompletedBookingCost.byProject(bookingClient.getCompletedBookingCosts(token)))))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProject(
            @CookieValue(value = "SESSION", required = false) String token,
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        Long companyId = getCompanyId(token);

        var bookingSpending = CompletedBookingCost.byProject(bookingClient.getCompletedBookingCosts(token));
        return projectService.updateProject(id, companyId, request)
                .map(project -> ResponseEntity.ok(withSpending(project, bookingSpending)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> archiveProject(
            @CookieValue(value = "SESSION", required = false) String token,
            @PathVariable Long id) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        Long companyId = getCompanyId(token);

        if (!projectService.archiveProject(id, companyId)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    private ProjectResponse withSpending(Project project, Map<Long, BigDecimal> bookingSpending) {
        return new ProjectResponse(project,
                expenseRepository.calculateProjectSpending(project.getId(), project.getCompanyId()),
                bookingSpending.getOrDefault(project.getId(), BigDecimal.ZERO));
    }
}
