package app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record WebSocketMessageRequest(
    @NotNull
    Long conversationId,

    @NotBlank
    @Size(max = 2000)
    String content
) {
}