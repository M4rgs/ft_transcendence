
package app.controller;

import app.dto.ProjectExpenseRequest;
import app.dto.ProjectExpenseResponse;
import app.service.JwtService;
import app.service.ProjectExpenseService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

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

    private ResponseEntity<Void> validateCompany(String token) {

        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(
                    HttpStatus.UNAUTHORIZED
            ).build();
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(
                    HttpStatus.FORBIDDEN
            ).build();
        }

        return null;
    }

    private Long getCompanyId(String token) {
        return Long.parseLong(jwtService.getUserId(token));
    }

    // CREATE EXPENSE
    @PostMapping("/projects/{projectId}/expenses")
    public ResponseEntity<?> createExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long projectId,

            @Valid @RequestBody ProjectExpenseRequest request) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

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
            return ResponseEntity.notFound().build();
        }
    }

    // GET ALL EXPENSES FOR A PROJECT
    @GetMapping("/projects/{projectId}/expenses")
    public ResponseEntity<?> getProjectExpenses(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long projectId) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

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
            return ResponseEntity.notFound().build();
        }
    }

    // GET ONE EXPENSE
    @GetMapping("/expenses/{expenseId}")
    public ResponseEntity<?> getExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long expenseId) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        Long companyId = getCompanyId(token);

        return expenseService.getExpense(expenseId, companyId)
                .map(expense ->
                        ResponseEntity.ok(
                                new ProjectExpenseResponse(expense)
                        )
                )
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // UPDATE EXPENSE
    @PutMapping("/expenses/{expenseId}")
    public ResponseEntity<?> updateExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long expenseId,

            @Valid @RequestBody ProjectExpenseRequest request) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        Long companyId = getCompanyId(token);

        return expenseService.updateExpense(
                expenseId,
                companyId,
                request
        ).map(expense ->
                ResponseEntity.ok(
                        new ProjectExpenseResponse(expense)
                )
        ).orElseGet(() ->
                ResponseEntity.notFound().build()
        );
    }

    // DELETE EXPENSE
    @DeleteMapping("/expenses/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long expenseId) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        Long companyId = getCompanyId(token);

        if (!expenseService.deleteExpense(expenseId, companyId)) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }

    // GET TOTAL SPENDING FOR A PROJECT
    @GetMapping("/projects/{projectId}/expenses/total")
    public ResponseEntity<?> getProjectSpending(
            @CookieValue(value = "SESSION", required = false)
            String token,

            @PathVariable Long projectId) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        Long companyId = getCompanyId(token);

        try {
            BigDecimal total = expenseService.getProjectSpending(
                    projectId,
                    companyId
            );

            return ResponseEntity.ok(total);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // GET TOTAL SPENDING FOR THE COMPANY
    @GetMapping("/expenses/total")
    public ResponseEntity<?> getCompanySpending(
            @CookieValue(value = "SESSION", required = false)
            String token) {

        ResponseEntity<Void> authError = validateCompany(token);

        if (authError != null) {
            return authError;
        }

        Long companyId = getCompanyId(token);

        return ResponseEntity.ok(
                expenseService.getCompanySpending(companyId)
        );
    }
}
