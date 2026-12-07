
package app.repository;

import app.entity.ProjectExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import java.time.LocalDate;

public interface ProjectExpenseRepository
        extends JpaRepository<ProjectExpense, Long> {

    List<ProjectExpense> findByProjectIdAndCompanyId(
            Long projectId,
            Long companyId
    );

    Optional<ProjectExpense> findByIdAndCompanyId(
            Long id,
            Long companyId
    );

    @Query("SELECT e.projectId FROM ProjectExpense e WHERE e.id = :id AND e.companyId = :companyId")
    Optional<Long> findProjectId(@Param("id") Long id, @Param("companyId") Long companyId);

    @Query("SELECT e.projectId, SUM(e.amount) FROM ProjectExpense e WHERE e.companyId = :companyId GROUP BY e.projectId")
    List<Object[]> sumExpensesByProject(@Param("companyId") Long companyId);

    default Map<Long, BigDecimal> spendingByProject(Long companyId) {
        return sumExpensesByProject(companyId).stream()
                .collect(Collectors.toMap(row -> (Long) row[0], row -> (BigDecimal) row[1]));
    }

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM ProjectExpense e
        WHERE e.projectId = :projectId
        AND e.companyId = :companyId
        """)
    BigDecimal calculateProjectSpending(
            @Param("projectId") Long projectId,
            @Param("companyId") Long companyId
    );

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM ProjectExpense e
        WHERE e.companyId = :companyId
        """)
    BigDecimal calculateCompanySpending(
            @Param("companyId") Long companyId
    );

    @Query(value = """
        SELECT
            EXTRACT(MONTH FROM expense_date) AS month,
            COALESCE(SUM(amount), 0) AS amount
        FROM project_expenses
        WHERE company_id = :companyId
          AND expense_date >= :startDate
          AND expense_date < :endDate
        GROUP BY EXTRACT(MONTH FROM expense_date)
        ORDER BY month
        """, nativeQuery = true)
    List<Object[]> calculateMonthlySpending(
            @Param("companyId") Long companyId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    @Query("""
        SELECT e.expenseDate, SUM(e.amount)
        FROM ProjectExpense e
        WHERE e.companyId = :companyId
          AND e.expenseDate >= :startDate
          AND e.expenseDate < :endDate
        GROUP BY e.expenseDate
        ORDER BY e.expenseDate
        """)
    List<Object[]> calculateDailySpending(
            @Param("companyId") Long companyId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
