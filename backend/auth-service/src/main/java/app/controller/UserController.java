package app.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.data.domain.Sort;

import app.model.UserPageResponse;
import app.model.UserStatsResponse;
import app.model.UserView;
import app.model.User;
import app.repository.UserRepository;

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
}
