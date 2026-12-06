package app.dto;

import java.time.LocalDateTime;

public record WorkerProfileReview(Long id, String service, Double rating, String text, LocalDateTime reviewedAt) {}
