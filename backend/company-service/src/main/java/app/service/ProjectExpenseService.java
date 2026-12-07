
package app.service;

import app.dto.ProjectExpenseRequest;
import app.entity.ProjectExpense;
import app.repository.ProjectExpenseRepository;
import app.repository.ProjectRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ProjectExpenseService {

    private final ProjectExpenseRepository expenseRepository;
    private final ProjectRepository projectRepository;

    public ProjectExpenseService(
            ProjectExpenseRepository expenseRepository,
            ProjectRepository projectRepository) {
        this.expenseRepository = expenseRepository;
        this.projectRepository = projectRepository;
    }

    @Transactional
    public ProjectExpense createExpense(
            Long projectId,
            Long companyId,
            ProjectExpenseRequest request) {

        requireEditableProject(projectId, companyId);

        ProjectExpense expense = new ProjectExpense();

        expense.setCompanyId(companyId);
        expense.setProjectId(projectId);
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setExpenseDate(request.getExpenseDate());

        return expenseRepository.save(expense);
    }

    public List<ProjectExpense> getProjectExpenses(
            Long projectId,
            Long companyId) {

        if (projectRepository.findByIdAndCompanyId(
                projectId, companyId).isEmpty()) {
            throw new IllegalArgumentException("Project not found");
        }

        return expenseRepository.findByProjectIdAndCompanyId(
                projectId,
                companyId
        );
    }

    public Optional<ProjectExpense> getExpense(
            Long expenseId,
            Long companyId) {

        return expenseRepository.findByIdAndCompanyId(
                expenseId,
                companyId
        );
    }

    @Transactional
    public Optional<ProjectExpense> updateExpense(
            Long expenseId,
            Long companyId,
            ProjectExpenseRequest request) {

        return findEditableExpense(expenseId, companyId).map(expense -> {
            expense.setAmount(request.getAmount());
            expense.setDescription(request.getDescription());
            expense.setExpenseDate(request.getExpenseDate());
            return expenseRepository.save(expense);
        });
    }

    @Transactional
    public boolean deleteExpense(
            Long expenseId,
            Long companyId) {

        return findEditableExpense(expenseId, companyId)
                .map(expense -> {
                    expenseRepository.delete(expense);
                    return true;
                }).orElse(false);
    }

    public BigDecimal getProjectSpending(
            Long projectId,
            Long companyId) {

        if (projectRepository.findByIdAndCompanyId(
                projectId, companyId).isEmpty()) {
            throw new IllegalArgumentException("Project not found");
        }

        return expenseRepository.calculateProjectSpending(
                projectId,
                companyId
        );
    }

    public BigDecimal getCompanySpending(Long companyId) {
        return expenseRepository.calculateCompanySpending(companyId);
    }
    private Optional<ProjectExpense> findEditableExpense(Long expenseId, Long companyId) {
        // Load the expense only after locking its project so concurrent edits read the latest amount.
        return expenseRepository.findProjectId(expenseId, companyId).flatMap(projectId -> {
            requireEditableProject(projectId, companyId);
            return expenseRepository.findByIdAndCompanyId(expenseId, companyId);
        });
    }

    private void requireEditableProject(Long projectId, Long companyId) {
        var project = projectRepository.findOwnedProjectForUpdate(projectId, companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));
        if (project.getArchivedAt() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Archived project expenses are read-only.");
        }
    }
}
