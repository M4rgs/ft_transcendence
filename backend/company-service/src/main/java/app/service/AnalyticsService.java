package app.service;

import app.client.BookingClient;
import app.client.BookingClient.BookedWorker;
import app.client.BookingClient.CompanyBooking;
import app.client.BookingClient.CompletedBookingCost;
import app.dto.AnalyticsResponse;
import app.dto.AnalyticsResponse.BookingPeriod;
import app.dto.AnalyticsResponse.SpendingPeriod;
import app.dto.PerformanceMetricResponse;
import app.dto.ProfessionDistributionResponse;
import app.dto.ProjectPerformanceResponse;
import app.dto.TopWorkerResponse;
import app.entity.Project;
import app.repository.ProjectExpenseRepository;
import app.repository.ProjectRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private static final List<String> PROFESSION_COLORS = List.of(
            "#6d28d9", "#2563eb", "#0f766e", "#b45309", "#be185d", "#475569"
    );

    private final ProjectRepository projectRepository;
    private final ProjectExpenseRepository expenseRepository;
    private final BookingClient bookingClient;

    public AnalyticsService(ProjectRepository projectRepository, ProjectExpenseRepository expenseRepository,
                            BookingClient bookingClient) {
        this.projectRepository = projectRepository;
        this.expenseRepository = expenseRepository;
        this.bookingClient = bookingClient;
    }

    public AnalyticsResponse getAnalytics(Long companyId, String token, LocalDate start, LocalDate end) {
        List<Project> projects = projectRepository.findByCompanyId(companyId);
        Map<Long, String> projectNames = projects.stream()
                .collect(Collectors.toMap(Project::getId, Project::getName));

        List<CompanyBooking> bookings = bookingClient.getCompanyBookingsForAnalytics(token).stream()
                .filter(booking -> {
                    LocalDate date = analyticsDate(booking);
                    return date != null && !date.isBefore(start) && !date.isAfter(end);
                })
                .toList();

        Map<Long, List<CompanyBooking>> bookingsByWorker = bookings.stream()
                .filter(booking -> booking.workerId() != null)
                .collect(Collectors.groupingBy(CompanyBooking::workerId));
        List<TopWorkerResponse> workers = bookingsByWorker.entrySet().stream()
                .filter(entry -> entry.getValue().stream().anyMatch(CompanyBooking::isBooked))
                .map(entry -> summarizeWorker(entry.getKey(), entry.getValue(), projectNames))
                .sorted(Comparator.comparingLong(TopWorkerResponse::jobs).reversed()
                        .thenComparing(TopWorkerResponse::name)
                        .thenComparing(TopWorkerResponse::id))
                .toList();

        long completed = bookings.stream().filter(AnalyticsService::isCompleted).count();
        Double completion = bookings.isEmpty() ? null : completed * 100.0 / bookings.size();
        var ratingAverage = workers.stream().map(TopWorkerResponse::rating)
                .filter(Objects::nonNull).mapToDouble(Double::doubleValue).average();
        Double rating = ratingAverage.isPresent() ? ratingAverage.getAsDouble() : null;

        List<PerformanceMetricResponse> performance = new ArrayList<>();
        if (completion != null) performance.add(new PerformanceMetricResponse("Completion", completion));
        if (rating != null) performance.add(new PerformanceMetricResponse("Rating", rating * 20));

        var bookingCosts = bookingClient.getCompletedBookingCosts(token);
        List<Object[]> expenses = new ArrayList<>(expenseRepository.calculateDailySpending(companyId, start, end.plusDays(1)));
        for (var cost : bookingCosts) {
            if (cost.date() != null && !cost.date().isBefore(start) && !cost.date().isAfter(end)) {
                expenses.add(new Object[]{cost.date(), cost.amount()});
            }
        }
        BigDecimal totalSpending = expenses.stream()
                .map(row -> (BigDecimal) row[1]).reduce(BigDecimal.ZERO, BigDecimal::add);
        boolean daily = ChronoUnit.DAYS.between(start, end) < 31;
        var projectSpending = expenseRepository.spendingByProject(companyId);
        var bookingSpending = CompletedBookingCost.byProject(bookingCosts);
        var visibleProjects = projects.stream().filter(project -> project.getArchivedAt() == null).toList();

        return new AnalyticsResponse(
                visibleProjects.stream()
                        .filter(project -> "IN_PROGRESS".equals(project.getStatus())
                                || "PLANNING".equals(project.getStatus())).count(),
                workers.size(),
                completed,
                totalSpending,
                completion,
                rating,
                spendingPeriods(expenses, start, end, daily),
                bookingPeriods(bookings, start, end, daily),
                visibleProjects.stream().map(project -> new ProjectPerformanceResponse(
                        project.getId(), project.getName(), project.getBudget(), project.getProgress(),
                        project.getBudget().subtract(projectSpending.getOrDefault(project.getId(), BigDecimal.ZERO))
                                .subtract(bookingSpending.getOrDefault(project.getId(), BigDecimal.ZERO)))).toList(),
                professionDistribution(workers),
                workers,
                performance
        );
    }

    private static boolean isCompleted(CompanyBooking booking) {
        return "COMPLETED".equals(booking.status());
    }

    private static LocalDate analyticsDate(CompanyBooking booking) {
        var timestamp = isCompleted(booking) && booking.completedAt() != null
                ? booking.completedAt() : booking.scheduledAt();
        return timestamp == null ? null : timestamp.toLocalDate();
    }

    private static Double completionRate(List<CompanyBooking> bookings, long completed) {
        long resolved = completed + bookings.stream().filter(booking ->
                "CANCELLED".equals(booking.status()) || "NO-SHOW".equals(booking.status())).count();
        return resolved == 0 ? null : completed * 100.0 / resolved;
    }

    private static TopWorkerResponse summarizeWorker(Long id, List<CompanyBooking> bookings,
                                                     Map<Long, String> projectNames) {
        List<CompanyBooking> confirmedOrRequested = bookings.stream().filter(CompanyBooking::isBooked).toList();
        BookedWorker worker = confirmedOrRequested.stream().map(CompanyBooking::worker)
                .filter(Objects::nonNull).findFirst().orElse(null);
        String name = worker == null ? "" : ((worker.firstName() == null ? "" : worker.firstName()) + " "
                + (worker.lastName() == null ? "" : worker.lastName())).strip();
        String profession = worker == null || worker.profession() == null || worker.profession().isBlank()
                ? "Unknown profession" : worker.profession();
        Double rating = worker == null ? null : worker.rating();
        if (rating != null && !(rating > 0 && rating <= 5)) rating = null;
        long completed = bookings.stream().filter(AnalyticsService::isCompleted).count();

        BigDecimal bookedAmount = confirmedOrRequested.stream()
                .filter(booking -> booking.currency() == null || "MAD".equals(booking.currency()))
                .map(CompanyBooking::price).filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        List<String> bookedProjects = confirmedOrRequested.stream().map(CompanyBooking::projectId)
                .filter(Objects::nonNull).map(projectId -> projectNames.getOrDefault(projectId, "Project #" + projectId))
                .distinct().sorted().toList();

        return new TopWorkerResponse(id, name.isEmpty() ? "Worker #" + id : name, profession,
                confirmedOrRequested.size(), completionRate(bookings, completed), rating, bookedAmount, bookedProjects);
    }

    private static List<ProfessionDistributionResponse> professionDistribution(List<TopWorkerResponse> workers) {
        Map<String, Long> counts = workers.stream().collect(Collectors.groupingBy(
                TopWorkerResponse::profession, TreeMap::new, Collectors.counting()));
        List<ProfessionDistributionResponse> result = new ArrayList<>();
        counts.forEach((profession, count) -> result.add(new ProfessionDistributionResponse(
                profession, count, PROFESSION_COLORS.get(result.size() % PROFESSION_COLORS.size()))));
        return result;
    }

    private static List<SpendingPeriod> spendingPeriods(List<Object[]> expenses, LocalDate start, LocalDate end,
                                                       boolean daily) {
        if (expenses.isEmpty()) return List.of();
        Map<LocalDate, BigDecimal> amounts = new TreeMap<>();
        for (Object[] row : expenses) {
            amounts.merge(periodStart((LocalDate) row[0], daily), (BigDecimal) row[1], BigDecimal::add);
        }
        return periods(start, end, daily).stream()
                .map(date -> new SpendingPeriod(label(date, daily), amounts.getOrDefault(date, BigDecimal.ZERO)))
                .toList();
    }

    private static List<BookingPeriod> bookingPeriods(List<CompanyBooking> bookings, LocalDate start, LocalDate end,
                                                      boolean daily) {
        if (bookings.isEmpty()) return List.of();
        Map<LocalDate, List<CompanyBooking>> byPeriod = bookings.stream().collect(Collectors.groupingBy(
                booking -> periodStart(analyticsDate(booking), daily)));

        return periods(start, end, daily).stream().map(date -> {
            long completed = 0, pending = 0, inProgress = 0, cancelled = 0, other = 0;
            for (CompanyBooking booking : byPeriod.getOrDefault(date, List.of())) {
                switch (booking.status()) {
                    case "COMPLETED" -> completed++;
                    case "NEW-REQUEST", "PENDING" -> pending++;
                    case "IN-PROGRESS", "ACCEPTED" -> inProgress++;
                    case "CANCELLED" -> cancelled++;
                    case null, default -> other++;
                }
            }
            return new BookingPeriod(label(date, daily), completed, pending, inProgress, cancelled, other);
        }).toList();
    }

    private static List<LocalDate> periods(LocalDate start, LocalDate end, boolean daily) {
        List<LocalDate> result = new ArrayList<>();
        for (LocalDate date = periodStart(start, daily); !date.isAfter(end);
             date = daily ? date.plusDays(1) : date.plusMonths(1)) {
            result.add(date);
        }
        return result;
    }

    private static LocalDate periodStart(LocalDate date, boolean daily) {
        return daily ? date : date.withDayOfMonth(1);
    }

    private static String label(LocalDate date, boolean daily) {
        return date.format(DateTimeFormatter.ofPattern(daily ? "d MMM" : "MMM yyyy", Locale.ENGLISH));
    }
}
