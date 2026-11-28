package app.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record CompanyBatchRequest(
        @NotEmpty
        List<@NotNull Long> userIds
) {}