package app.service;

import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import app.dto.AdminActionLogPageResponse;
import app.dto.AdminActionLogResponse;
import app.model.AdminActionLog;
import app.repository.AdminActionLogRepository;

@Service
public class AdminPlatformService {

    private final AdminActionLogRepository logRepository;

    public AdminPlatformService(
            AdminActionLogRepository logRepository)
    {
        this.logRepository = logRepository;
    }

    public AdminActionLogPageResponse getAuditLogs(String action, String targetType, int page, int size)
    {
        if (page < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "page must not be negative"
            );
        }

        if (size <= 0 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "size must be between 1 and 100"
            );
        }

        String normalizedAction =
            action == null || action.isBlank() ? null : action.trim().toUpperCase(Locale.ROOT);

        String normalizedTargetType =
            targetType == null || targetType.isBlank()
                ? null
                : targetType.trim().toLowerCase(Locale.ROOT);

        Pageable pageable = PageRequest.of(
            page,
            size,
            Sort.by(
                Sort.Order.desc("createdAt"),
                Sort.Order.desc("id")
            )
        );

        Page<AdminActionLog> result;

        if (normalizedAction != null
                && normalizedTargetType != null) {
            result =
                logRepository
                    .findByActionAndTargetTypeIgnoreCase(
                        normalizedAction,
                        normalizedTargetType,
                        pageable
                    );
        } else if (normalizedAction != null) {
            result = logRepository.findByAction(
                normalizedAction,
                pageable
            );
        } else if (normalizedTargetType != null) {
            result =
                logRepository.findByTargetTypeIgnoreCase(
                    normalizedTargetType,
                    pageable
                );
        } else {
            result = logRepository.findAll(pageable);
        }

        List<AdminActionLogResponse> content = result.getContent().stream().map(AdminActionLogResponse::from).toList();

        return new AdminActionLogPageResponse(
            content,
            result.getTotalElements(),
            result.getTotalPages(),
            result.getNumber(),
            result.getSize()
        );
    }
}