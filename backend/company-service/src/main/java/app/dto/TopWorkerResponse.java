package app.dto;

import java.math.BigDecimal;
import java.util.List;

public record TopWorkerResponse(
        Long id,
        String name,
        String profession,
        long jobs,
        Double completion,
        Double rating,
        BigDecimal bookedAmount,
        List<String> projects
) {}
