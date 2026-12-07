
package app.controller;

import app.dto.ProjectExpenseRequest;
import app.dto.ProjectExpenseResponse;
import app.service.JwtService;
import app.service.ProjectExpenseService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/company")
public class ProjectExpenseController {

    private final ProjectExpenseService expenseService;
    private final JwtService jwtService;

    public ProjectExpenseController(
            ProjectExpenseService expenseService,
            JwtService jwtService) {
        this.expenseService = expenseService;
        this.jwtService = jwtService;
    }

    private void validateCompany(String token) {
        if (token == null || !jwtService.isValidateJwt(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session has expired. Please sign in again.");
        }
        if (!"company".equals(jwtService.getRole(token))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A company account is required to access project expenses.");
        }
    }

    private Long getCompanyId(String token) {
        return Long.parseLong(jwtService.getUserId(token));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleInvalidExpense(MethodArgumentNotValidException error) {
        String message = error.getBindingResult().getFieldErrors().stream()
                .map(field -> field.getDefaultMessage())
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .collect(Collectors.joining(". "));
        return ResponseEntity.badRequest().body(Map.of("message",
                message.isBlank() ? "Check the expense details and try again." : message + "."));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableExpense() {
        return ResponseEntity.badRequest().body(Map.of("message",
                "The expense details could not be read. Check the amount and expense date and try again."));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleInvalidExpenseId() {
        return ResponseEntity.badRequest().body(Map.of("message", "Use a valid project or expense ID."));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleExpenseFailure(ResponseStatusException error) {
        return ResponseEntity.status(error.getStatusCode()).body(Map.of("message",
                Objects.requireNonNullElse(error.getReason(), "The expense request could not be completed.")));
    }

    // CREATE EXPENSE
    @PostMapping("/projects/{projectId}/expenses")
    public ResponseEntity<?> createExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long projectId,

            @Valid @RequestBody ProjectExpenseRequest request) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        try {
            ProjectExpenseResponse response =
                    new ProjectExpenseResponse(
                            expenseService.createExpense(
                                    projectId,
                                    companyId,
                                    request
                            )
                    );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found.");
        }
    }

    // GET ALL EXPENSES FOR A PROJECT
    @GetMapping("/projects/{projectId}/expenses")
    public ResponseEntity<?> getProjectExpenses(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long projectId) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        try {
            List<ProjectExpenseResponse> expenses =
                    expenseService.getProjectExpenses(
                            projectId,
                            companyId
                    ).stream()
                    .map(ProjectExpenseResponse::new)
                    .toList();

            return ResponseEntity.ok(expenses);

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found.");
        }
    }

    // GET ONE EXPENSE
    @GetMapping("/expenses/{expenseId}")
    public ResponseEntity<?> getExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long expenseId) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        return expenseService.getExpense(expenseId, companyId)
                .map(expense ->
                        ResponseEntity.ok(
                                new ProjectExpenseResponse(expense)
                        )
                )
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found."));
    }

    // UPDATE EXPENSE
    @PutMapping("/expenses/{expenseId}")
    public ResponseEntity<?> updateExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long expenseId,

            @Valid @RequestBody ProjectExpenseRequest request) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        return expenseService.updateExpense(
                expenseId,
                companyId,
                request
        ).map(expense ->
                ResponseEntity.ok(
                        new ProjectExpenseResponse(expense)
                )
        ).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found."));
    }

    // DELETE EXPENSE
    @DeleteMapping("/expenses/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long expenseId) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        if (!expenseService.deleteExpense(expenseId, companyId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found.");
        }

        return ResponseEntity.noContent().build();
    }

    // GET TOTAL SPENDING FOR A PROJECT
    @GetMapping("/projects/{projectId}/expenses/total")
    public ResponseEntity<?> getProjectSpending(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long projectId) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        try {
            BigDecimal total = expenseService.getProjectSpending(
                    projectId,
                    companyId
            );

            return ResponseEntity.ok(total);

        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found.");
        }
    }

    // GET TOTAL SPENDING FOR THE COMPANY
    @GetMapping("/expenses/total")
    public ResponseEntity<?> getCompanySpending(
            @CookieValue(value = "SESSION", required = false)
            String token) {

        validateCompany(token);

        Long companyId = getCompanyId(token);

        return ResponseEntity.ok(
                expenseService.getCompanySpending(companyId)
        );
    }
}
