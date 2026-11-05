package app.dto;

import java.util.List;

public record SlotsRequest(List<SlotDto> availableSlots) {}