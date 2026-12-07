package app.dto;

import java.math.BigDecimal;

public record ProjectPerformanceResponse(Long id, String name, BigDecimal budget, Integer completion,
                                         BigDecimal remainingBudget) {}
