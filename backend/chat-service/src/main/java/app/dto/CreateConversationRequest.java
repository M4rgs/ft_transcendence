package app.dto;

import jakarta.validation.constraints.NotNull;

public record CreateConversationRequest(
    @NotNull Long recipientId
) {
}
