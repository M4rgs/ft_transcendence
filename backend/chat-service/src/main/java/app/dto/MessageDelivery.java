package app.dto;

public record MessageDelivery(
    Long recipientId,
    MessageResponse message
) {
}