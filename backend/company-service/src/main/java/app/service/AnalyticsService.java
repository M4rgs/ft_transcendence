package app.service;

import app.client.BookingClient;
import app.client.WorkerClient;
import app.dto.AnalyticsResponse;
import app.dto.MonthlySpendingResponse;
import app.dto.PerformanceMetricResponse;
import app.dto.ProfessionDistributionResponse;
import app.dto.ProjectPerformanceResponse;
import app.dto.TopWorkerResponse;
import app.repository.ProjectExpenseRepository;
import app.repository.ProjectRepository;
import app.repository.ProjectWorkerRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.util.*;
import java.util.stream.Collectors;
import java.util.Objects;

@Service
public class AnalyticsService {

    private final ProjectRepository projectRepository;
    private final ProjectExpenseRepository expenseRepository;
    private final ProjectWorkerRepository projectWorkerRepository;
    private final BookingClient bookingClient;
    private final WorkerClient workerClient;

    public AnalyticsService(
            ProjectRepository projectRepository,
            ProjectExpenseRepository expenseRepository,
            ProjectWorkerRepository projectWorkerRepository,
            BookingClient bookingClient,
            WorkerClient workerClient) {
        this.projectRepository = projectRepository;
        this.expenseRepository = expenseRepository;
        this.projectWorkerRepository = projectWorkerRepository;
        this.bookingClient = bookingClient;
        this.workerClient = workerClient;
    }

    public AnalyticsResponse getAnalytics(Long companyId, String token) {
        // 1. Get projects for this company
        List<app.entity.Project> projects = projectRepository.findByCompanyId(companyId);

        // 2. Get bookings for this company from booking service
        List<Map<String, Object>> bookings = bookingClient.getCompanyBookings(token);

        // 3. Calculate metrics from projects
        long activeProjects = projects.stream()
                .filter(p -> "IN_PROGRESS".equals(p.getStatus()) || "PLANNING".equals(p.getStatus()))
                .count();
        long completedProjects = projects.stream()
                .filter(p -> "COMPLETED".equals(p.getStatus()))
                .count();

        // 4. Calculate total spending from expenses
        BigDecimal totalSpending = expenseRepository.calculateCompanySpending(companyId);
        if (totalSpending == null) totalSpending = BigDecimal.ZERO;

        // 5. Calculate monthly spending for charts
        int currentYear = LocalDate.now().getYear();
        LocalDate startDate = LocalDate.of(currentYear, 1, 1);
        LocalDate endDate = startDate.plusYears(1);

        List<Object[]> monthlyResults = expenseRepository.calculateMonthlySpending(
                companyId, startDate, endDate);

        BigDecimal[] monthlyAmounts = new BigDecimal[12];
        for (int i = 0; i < 12; i++) monthlyAmounts[i] = BigDecimal.ZERO;

        for (Object[] row : monthlyResults) {
            int monthNumber = ((Number) row[0]).intValue();
            BigDecimal amount = (BigDecimal) row[1];
            monthlyAmounts[monthNumber - 1] = amount;
        }

        List<MonthlySpendingResponse> monthlySpending = new ArrayList<>();
        for (Month month : Month.values()) {
            monthlySpending.add(new MonthlySpendingResponse(
                    month.name(),
                    monthlyAmounts[month.getValue() - 1]
            ));
        }

        // 6. Get workers from project_workers
        long distinctWorkers = projectWorkerRepository.countDistinctWorkersByCompanyId(companyId);

        // 7. Calculate completed jobs from bookings
        long completedJobs = bookings.stream()
                .filter(b -> "COMPLETED".equals(b.get("status")))
                .count();

        // 8. Calculate completion rate
        long totalJobs = bookings.size();
        double completionRate = totalJobs > 0 ? (completedJobs * 100.0 / totalJobs) : 0.0;

        // 9. Average worker rating (from worker service - fallback for now)
        double avgWorkerRating = 4.7; // Will be calculated from worker data

        // 10. Jobs by period data (for the bar chart)
        List<Map<String, Object>> jobsByPeriod = generateJobsByPeriod(bookings);

        // 11. Project performance data
        List<ProjectPerformanceResponse> projectPerformance = projects.stream()
                .map(p -> new ProjectPerformanceResponse(
                        p.getName(),
                        p.getBudget(),
                        p.getProgress().doubleValue(),
                        p.getProgress() >= 80 ? 80 : p.getProgress() + 10.0 // target slightly above current
                ))
                .collect(Collectors.toList());

        // 12. Profession distribution - we need to get this from worker service
        // For now, using project workers data
        List<ProfessionDistributionResponse> professionDistribution = getProfessionDistribution(token);

        // 13. Top workers
        List<TopWorkerResponse> topWorkers = getTopWorkers(companyId, token, projects, bookings);

        // 14. Performance metrics (radar chart)
        List<PerformanceMetricResponse> performanceMetrics = List.of(
                new PerformanceMetricResponse("Completion", completionRate),
                new PerformanceMetricResponse("Rating", (avgWorkerRating / 5.0) * 100),
                new PerformanceMetricResponse("Reliability", calculateReliability(bookings)),
                new PerformanceMetricResponse("Punctuality", calculatePunctuality(bookings)),
                new PerformanceMetricResponse("Communication", calculateCommunication(bookings))
        );

        return new AnalyticsResponse(
                activeProjects,
                distinctWorkers,
                completedJobs,
                totalSpending,
                completionRate,
                avgWorkerRating,
                monthlySpending,
                jobsByPeriod,
                projectPerformance,
                professionDistribution,
                topWorkers,
                performanceMetrics
        );
    }

    private List<Map<String, Object>> generateJobsByPeriod(List<Map<String, Object>> bookings) {
        // Group bookings by month/week
        Map<String, Map<String, Integer>> periodData = new LinkedHashMap<>();

        LocalDate now = LocalDate.now();
        for (int i = 5; i >= 0; i--) {
            LocalDate date = now.minusMonths(i);
            String label = date.getMonth().name().substring(0, 3) + " " + date.getYear();
            periodData.put(label, Map.of("completed", 0, "pending", 0));
        }

        for (Map<String, Object> booking : bookings) {
            Object scheduledAt = booking.get("scheduledAt");
            if (scheduledAt != null) {
                try {
                    LocalDateTime dateTime = LocalDateTime.parse(scheduledAt.toString().substring(0, 19));
                    String label = dateTime.getMonth().name().substring(0, 3) + " " + dateTime.getYear();
                    Map<String, Integer> counts = periodData.getOrDefault(label, Map.of("completed", 0, "pending", 0));
                    String status = (String) booking.get("status");
                    if ("COMPLETED".equals(status)) {
                        counts = new HashMap<>(counts);
                        counts.put("completed", counts.get("completed") + 1);
                    } else {
                        counts = new HashMap<>(counts);
                        counts.put("pending", counts.get("pending") + 1);
                    }
                    periodData.put(label, counts);
                } catch (Exception e) {
                    // Ignore parsing errors
                }
            }
        }

        return periodData.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("label", e.getKey());
                    m.put("completed", e.getValue().get("completed"));
                    m.put("pending", e.getValue().get("pending"));
                    return m;
                })
                .collect(Collectors.toList());
    }

    private List<ProfessionDistributionResponse> getProfessionDistribution(String token) {
        // Try to get from worker service
        try {
            app.dto.PlatformWorkerPageResponse response = workerClient.getVerifiedWorkers(0, 100);
            if (response != null && response.getContent() != null) {
                Map<String, Long> professionCounts = response.getContent().stream()
                        .collect(Collectors.groupingBy(
                                w -> w.getProfession(),
                                Collectors.counting()
                        ));

                List<String> colors = List.of("#78716c", "#f59e0b", "#3b82f6", "#8b5cf6", "#92400e", "#ec4899", "#06b6d4", "#84cc16");

                List<Map.Entry<String, Long>> entries = new ArrayList<>(professionCounts.entrySet());
                List<ProfessionDistributionResponse> result = new ArrayList<>();
                for (int i = 0; i < entries.size(); i++) {
                    Map.Entry<String, Long> entry = entries.get(i);
                    result.add(new ProfessionDistributionResponse(
                            entry.getKey(),
                            entry.getValue(),
                            colors.get(i % colors.size())
                    ));
                }
                return result;
            }
        } catch (Exception e) {
            // Fallback
        }

        // Fallback
        return List.of(
                new ProfessionDistributionResponse("Masons", 0, "#78716c"),
                new ProfessionDistributionResponse("Electricians", 0, "#f59e0b"),
                new ProfessionDistributionResponse("Plumbers", 0, "#3b82f6"),
                new ProfessionDistributionResponse("Painters", 0, "#8b5cf6"),
                new ProfessionDistributionResponse("Carpenters", 0, "#92400e")
        );
    }

    private List<TopWorkerResponse> getTopWorkers(Long companyId, String token, List<app.entity.Project> projects, List<Map<String, Object>> bookings) {
        try {
            app.dto.PlatformWorkerPageResponse response = workerClient.getVerifiedWorkers(0, 50);
            if (response != null && response.getContent() != null) {
                // Create a map of worker bookings
                Map<Long, List<Map<String, Object>>> workerBookings = bookings.stream()
                        .filter(b -> b.get("workerId") != null)
                        .collect(Collectors.groupingBy(
                                b -> ((Number) b.get("workerId")).longValue()
                        ));

                return response.getContent().stream()
                        .map(w -> {
                            List<Map<String, Object>> wBookings = workerBookings.getOrDefault(w.getId(), List.of());
                            int jobs = wBookings.size();
                            long completed = wBookings.stream().filter(b -> "COMPLETED".equals(b.get("status"))).count();
                            double completion = jobs > 0 ? (completed * 100.0 / jobs) : 0;
                            double rating = w.getRating();
                            int reliability = (int) Math.round(completion); // use completion as reliability proxy

                            // Find project for this worker
                            String projectName = "N/A";
                            for (app.entity.Project p : projects) {
                                // Check if worker is assigned to this project
                                // We'd need project_worker data for this
                            }

                            BigDecimal paid = BigDecimal.valueOf(wBookings.stream()
                                    .map(b -> (Number) b.get("price"))
                                    .filter(Objects::nonNull)
                                    .map(Number::doubleValue)
                                    .reduce(0.0, Double::sum))
                            .setScale(2, RoundingMode.HALF_UP);

                            return new TopWorkerResponse(
                                    w.getId(),
                                    w.getFirstName() + " " + w.getLastName(),
                                    w.getProfession(),
                                    jobs,
                                    completion,
                                    rating,
                                    reliability,
                                    paid,
                                    projectName
                            );
                        })
                        .sorted((a, b) -> Double.compare(b.getCompletion(), a.getCompletion()))
                        .limit(10)
                        .collect(Collectors.toList());
            }
        } catch (Exception e) {
            // Fallback
        }

        return List.of();
    }

    private double calculateReliability(List<Map<String, Object>> bookings) {
        long total = bookings.size();
        if (total == 0) return 0;
        long completed = bookings.stream().filter(b -> "COMPLETED".equals(b.get("status"))).count();
        long cancelled = bookings.stream().filter(b -> "CANCELLED".equals(b.get("status"))).count();
        return ((completed - cancelled) * 100.0 / total);
    }

    private double calculatePunctuality(List<Map<String, Object>> bookings) {
        // Simplified - would need actual scheduled vs actual times
        return 85.0;
    }

    private double calculateCommunication(List<Map<String, Object>> bookings) {
        // Simplified
        return 78.0;
    }
}