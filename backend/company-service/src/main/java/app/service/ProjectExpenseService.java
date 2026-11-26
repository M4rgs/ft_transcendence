
package app.service;

import app.dto.ProjectExpenseRequest;
import app.entity.ProjectExpense;
import app.repository.ProjectExpenseRepository;
import app.repository.ProjectRepository;

import org.springframework.stereotype.Service;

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

    public ProjectExpense createExpense(
            Long projectId,
            Long companyId,
            ProjectExpenseRequest request) {

        boolean projectExists =
                projectRepository.findByIdAndCompanyId(
                        projectId,
                        companyId
                ).isPresent();

        if (!projectExists) {
            throw new IllegalArgumentException("Project not found");
        }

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

    public Optional<ProjectExpense> updateExpense(
            Long expenseId,
            Long companyId,
            ProjectExpenseRequest request) {

        return expenseRepository.findByIdAndCompanyId(
                expenseId,
                companyId
        ).map(expense -> {
            expense.setAmount(request.getAmount());
            expense.setDescription(request.getDescription());
            expense.setExpenseDate(request.getExpenseDate());

            return expenseRepository.save(expense);
        });
    }

    public boolean deleteExpense(
            Long expenseId,
            Long companyId) {

        return expenseRepository.findByIdAndCompanyId(
                expenseId,
                companyId
        ).map(expense -> {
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
}
