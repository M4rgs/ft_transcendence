package app.service;

import app.repository.EarningsRepository;
import app.entity.Earnings;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class EarningsService {

    private final EarningsRepository earningsRepository;

    public EarningsService(EarningsRepository earningsRepository) {
        this.earningsRepository = earningsRepository;
    }

    public Map<String, Object> getYearlyEarnings(Long workerId, int year) {

        List<Object[]> results = earningsRepository.getMonthlyEarnings(workerId, year);

        String[] months = {
            "January", "February", "March", "April",
            "May", "June", "July", "August",
            "September", "October", "November", "December"
        };

        List<Map<String, Object>> monthlyEarnings = new ArrayList<>();
        double total = 0;

        for (int i = 1; i <= 12; i++) {
            double amount = 0;

            for (Object[] row : results) {
                if (((Number) row[0]).intValue() == i) {
                    amount = ((Number) row[1]).doubleValue();
                    break;
                }
            }

            Map<String, Object> month = new HashMap<>();
            month.put("month", months[i - 1]);
            month.put("amount", amount);

            monthlyEarnings.add(month);
            total += amount;
        }

        Map<String, Object> response = new HashMap<>();
        response.put("year", year);
        response.put("total", total);
        response.put("monthlyEarnings", monthlyEarnings);

        return response;
    }

    public Earnings addEarning(Long workerId, double amount) {

        Earnings earning = new Earnings();
        earning.setWorkerId(workerId);
        earning.setAmount(amount);
        earning.setEarnedAt(java.time.LocalDateTime.now());

        return earningsRepository.save(earning);
    }
}