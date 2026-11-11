package app.dto;

import java.time.LocalDateTime;

public record SlotDto(Long id, LocalDateTime start, LocalDateTime end) {}