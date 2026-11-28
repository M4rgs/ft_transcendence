package app.controller;

import app.dto.AssignWorkerRequest;
import app.dto.ProjectWorkerResponse;
import app.service.JwtService;
import app.service.ProjectWorkerService;
import app.service.ProjectWorkerService.DuplicateAssignmentException;
import app.service.ProjectWorkerService.ProjectNotFoundException;
import app.service.ProjectWorkerService.WorkerNotEligibleException;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/company/projects/{projectId}/workers")
public class ProjectWorkerController {

    private final ProjectWorkerService assignmentService;
    private final JwtService jwtService;

    public ProjectWorkerController(
            ProjectWorkerService assignmentService,
            JwtService jwtService) {
        this.assignmentService = assignmentService;
        this.jwtService = jwtService;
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

    @PostMapping
    public ResponseEntity<?> assignWorker(
            @CookieValue(value = "SESSION", required = false) String token,
            @PathVariable Long projectId,
            @Valid @RequestBody AssignWorkerRequest request) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        try {
            var assignment = assignmentService.assignWorker(
                    Long.parseLong(jwtService.getUserId(token)),
                    projectId,
                    request.getWorkerId());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ProjectWorkerResponse(assignment, null));

        } catch (ProjectNotFoundException exception) {
            return ResponseEntity.notFound().build();

        } catch (WorkerNotEligibleException exception) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body("Worker does not exist or is not verified.");

        } catch (DuplicateAssignmentException exception) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("This worker is already assigned to this project.");
        }
    }

    @GetMapping
    public ResponseEntity<?> getProjectWorkers(
            @CookieValue(value = "SESSION", required = false) String token,
            @PathVariable Long projectId) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        try {
            List<ProjectWorkerResponse> response =
                    assignmentService.getProjectWorkers(
                            Long.parseLong(jwtService.getUserId(token)),
                            projectId);

            return ResponseEntity.ok(response);

        } catch (ProjectNotFoundException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{workerId}")
    public ResponseEntity<Void> removeWorker(
            @CookieValue(value = "SESSION", required = false) String token,
            @PathVariable Long projectId,
            @PathVariable Long workerId) {

        ResponseEntity<Void> authError = validateCompany(token);
        if (authError != null) return authError;

        boolean removed = assignmentService.removeWorker(
                Long.parseLong(jwtService.getUserId(token)),
                projectId,
                workerId);

        return removed
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
}