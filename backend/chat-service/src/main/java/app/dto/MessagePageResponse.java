package app.dto;

import java.util.List;

import org.springframework.data.domain.Page;

import app.model.Message;

public record MessagePageResponse(
    List<MessageResponse> content,
    int page,
    int size,
    long totalElements,
    int totalPages
) {
    public static MessagePageResponse from(Page<Message> messages) {
        List<MessageResponse> content = messages.getContent()
            .stream()
            .map(MessageResponse::from)
            .toList();

        return new MessagePageResponse(
            content,
            messages.getNumber(),
            messages.getSize(),
            messages.getTotalElements(),
            messages.getTotalPages()
        );
    }
}
