package app.dto;

import java.time.LocalDateTime;

public record SlotDto( Integer id, LocalDateTime start, LocalDateTime end) {}