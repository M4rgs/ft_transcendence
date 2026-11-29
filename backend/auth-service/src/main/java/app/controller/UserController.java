package app.controller;


import app.model.UserGrowthResponse;
import app.model.UserIdentityBatchRequest;

import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.data.domain.Sort;

import app.model.UserPageResponse;
import app.model.UserStatsResponse;
import app.model.UserView;
import app.model.UserIdentityResponse;
import app.model.CustomerStatsResponse;
import app.model.CompanyStatsResponse;
import app.model.User;
import app.repository.UserRepository;
import jakarta.validation.Valid;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;



@RestController
@RequestMapping("/api/auth/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public UserPageResponse getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        Boolean banned = null;
        if ("banned".equals(status)) banned = true;
        else if ("active".equals(status)) banned = false;
        else if (status != null && !status.isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status must be banned or active");

        if (search == null)
            search = "";
        if (size > 100)
            size = 100;
        if (size <= 0 || page < 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "page must be >= 0 and size must be >= 1");
        Sort sort = Sort.by(
            Sort.Order.desc("createdAt"),
            Sort.Order.desc("id")
        );
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> result = userRepository.findByFilters(role, banned, search, pageable);
        return UserPageResponse.from(result);
    }

    @GetMapping("/{id}/identity")
    public UserIdentityResponse getUserIdentity(@PathVariable Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            ));

        return UserIdentityResponse.from(user);
    }

    @GetMapping("/stats")
    public UserStatsResponse getStats() {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(30);
        return new UserStatsResponse(
            userRepository.count(),
            userRepository.countByIsBannedFalse(),
            userRepository.countByIsBannedTrue(),
            userRepository.countByCreatedAtAfter(cutoff),
            userRepository.countByRoleAndIsBannedFalse("worker"),
            userRepository.countByRoleAndIsBannedFalse("customer"),
            userRepository.countByRoleAndIsBannedFalse("company")
        );
    }
    @PatchMapping("/{id}/ban")
    public ResponseEntity<UserView> ban(@PathVariable Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(null);
        user.setBanned(true);
        userRepository.save(user);
        return ResponseEntity.ok(UserView.from(user));
    }

    @PatchMapping("/{id}/unban")
    public ResponseEntity<UserView> unban(@PathVariable Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(null);
        user.setBanned(false);
        userRepository.save(user);
        return ResponseEntity.ok(UserView.from(user));
    }
    @GetMapping("/growth")
    public List<UserGrowthResponse> getGrowth(@RequestParam(defaultValue = "6") int months)
    {
        if (months < 1 || months > 12) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "months must be between 1 and 12"
            );
        }

        YearMonth firstMonth = YearMonth.now().minusMonths(months - 1L);

        LocalDateTime start = firstMonth.atDay(1).atStartOfDay();

        long totalUsers = userRepository.countByCreatedAtBefore(start);

        long totalWorkers = userRepository.countByRoleIgnoreCaseAndCreatedAtBefore("worker", start);

        Map<YearMonth, long[]> monthlyRegistrations = new HashMap<>();

        for (Object[] row : userRepository.countRegistrationsByMonthAndRole(start)) {

            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            String role = (String) row[2];
            long count = ((Number) row[3]).longValue();

            YearMonth registrationMonth = YearMonth.of(year, month);

            long[] monthCounts = monthlyRegistrations.computeIfAbsent( registrationMonth, ignored -> new long[2]);

            monthCounts[0] += count;

            if ("worker".equalsIgnoreCase(role)) 
            {
                monthCounts[1] += count;
            }
        }

        List<UserGrowthResponse> growth = new ArrayList<>();

        for (int index = 0; index < months; index++) 
        {
            YearMonth month = firstMonth.plusMonths(index);

            long[] monthCounts = monthlyRegistrations.getOrDefault(month,new long[2]);

            totalUsers += monthCounts[0];
            totalWorkers += monthCounts[1];

            growth.add(new UserGrowthResponse(month.toString(), totalUsers, totalWorkers));
        }

        return growth;
    }
    @GetMapping("/customer-stats")
    public CustomerStatsResponse getCustomerStats() {
        String customerRole = "customer";

        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        LocalDateTime previousMonthStart =
            previousMonth.atDay(1).atStartOfDay();

        LocalDateTime currentMonthStart =
            currentMonth.atDay(1).atStartOfDay();

        LocalDateTime nextMonthStart =
            currentMonth.plusMonths(1).atDay(1).atStartOfDay();

        long totalCustomers =
            userRepository.countByRole(customerRole);

        long activeCustomers =
            userRepository.countByRoleAndIsBannedFalse(customerRole);

        long suspendedCustomers =
            userRepository.countByRoleAndIsBannedTrue(customerRole);

        long newThisMonth =
            userRepository
                .countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                    customerRole,
                    currentMonthStart,
                    nextMonthStart
                );

        long newLastMonth =
            userRepository
                .countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                    customerRole,
                    previousMonthStart,
                    currentMonthStart
                );

        double monthlyGrowthPercentage;

        if (newLastMonth == 0) {
            monthlyGrowthPercentage = newThisMonth == 0 ? 0.0 : 100.0;
        } 
        else {
            monthlyGrowthPercentage =
                ((newThisMonth - newLastMonth) * 100.0) / newLastMonth;
        }

        monthlyGrowthPercentage =
            Math.round(monthlyGrowthPercentage * 10.0) / 10.0;

        return new CustomerStatsResponse(
            totalCustomers,
            activeCustomers,
            newThisMonth,
            suspendedCustomers,
            monthlyGrowthPercentage
        );
    }

    @GetMapping("/company-stats")
    public CompanyStatsResponse getCompanyStats() {
        String companyRole = "company";

        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        LocalDateTime previousMonthStart =
            previousMonth.atDay(1).atStartOfDay();
        LocalDateTime currentMonthStart =
            currentMonth.atDay(1).atStartOfDay();
        LocalDateTime nextMonthStart =
            currentMonth.plusMonths(1).atDay(1).atStartOfDay();

        long totalCompanies =
            userRepository.countByRole(companyRole);
        long activeCompanies =
            userRepository.countByRoleAndIsBannedFalse(companyRole);
        long suspendedCompanies =
            userRepository.countByRoleAndIsBannedTrue(companyRole);
        long newThisMonth =
            userRepository
                .countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                    companyRole,
                    currentMonthStart,
                    nextMonthStart
                );
        long newLastMonth =
            userRepository
                .countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                    companyRole,
                    previousMonthStart,
                    currentMonthStart
                );

        double monthlyGrowthPercentage;
        if (newLastMonth == 0) {
            monthlyGrowthPercentage = newThisMonth == 0 ? 0.0 : 100.0;
        } else {
            monthlyGrowthPercentage =
                ((newThisMonth - newLastMonth) * 100.0) / newLastMonth;
        }

        monthlyGrowthPercentage =
            Math.round(monthlyGrowthPercentage * 10.0) / 10.0;

        return new CompanyStatsResponse(
            totalCompanies,
            activeCompanies,
            newThisMonth,
            suspendedCompanies,
            monthlyGrowthPercentage
        );
    }

    @PostMapping("/identities")
    public List<UserIdentityResponse> getUserIdentities(
        @Valid @RequestBody UserIdentityBatchRequest request
    ) {
        return userRepository.findAllById(request.userIds())
            .stream()
            .map(UserIdentityResponse::from)
            .toList();
    }
}
