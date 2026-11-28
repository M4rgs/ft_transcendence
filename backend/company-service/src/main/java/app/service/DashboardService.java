package app.service;

import app.dto.DashboardStatsResponse;
import app.dto.MonthlySpendingResponse;
import app.repository.ProjectExpenseRepository;
import app.repository.ProjectRepository;
import app.repository.ProjectWorkerRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.List;

@Service
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final ProjectExpenseRepository expenseRepository;
    private final ProjectWorkerRepository projectWorkerRepository;

    public DashboardService(
            ProjectRepository projectRepository,
            ProjectExpenseRepository expenseRepository,
            ProjectWorkerRepository projectWorkerRepository) {

        this.projectRepository = projectRepository;
        this.expenseRepository = expenseRepository;
        this.projectWorkerRepository = projectWorkerRepository;
    }

    public DashboardStatsResponse getDashboardStats(Long companyId) {

        // 1. Count projects belonging to this company
        long totalProjects =
                projectRepository.countByCompanyId(companyId);

        // 2. Calculate actual recorded spending
        BigDecimal totalSpending =
                expenseRepository.calculateCompanySpending(companyId);

        // 3. Calculate monthly spending for the current year
        int currentYear = LocalDate.now().getYear();

        LocalDate startDate = LocalDate.of(currentYear, 1, 1);
        LocalDate endDate = startDate.plusYears(1);

        List<Object[]> monthlyResults =
                expenseRepository.calculateMonthlySpending(
                        companyId,
                        startDate,
                        endDate
                );

        // 4. Initialize all 12 months with zero
        BigDecimal[] monthlyAmounts = new BigDecimal[12];

        for (int i = 0; i < 12; i++) {
            monthlyAmounts[i] = BigDecimal.ZERO;
        }

        // 5. Fill months that have recorded expenses
        for (Object[] row : monthlyResults) {

            int monthNumber = ((Number) row[0]).intValue();
            BigDecimal amount = (BigDecimal) row[1];

            monthlyAmounts[monthNumber - 1] = amount;
        }

        // 6. Build monthly response
        List<MonthlySpendingResponse> monthlySpending =
                new ArrayList<>();

        for (Month month : Month.values()) {

            monthlySpending.add(
                    new MonthlySpendingResponse(
                            month.name(),
                            monthlyAmounts[month.getValue() - 1]
                    )
            );
        }

        return new DashboardStatsResponse(
                totalProjects,
                totalSpending,
                monthlySpending,
                projectWorkerRepository.countDistinctWorkersByCompanyId(companyId)
        );
    }
}