package app.model;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record UserIdentityBatchRequest(
    @NotEmpty
    List<@NotNull Long> userIds
) {}