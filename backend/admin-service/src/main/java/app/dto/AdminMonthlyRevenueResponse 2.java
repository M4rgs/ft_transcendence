package app.dto;

import java.math.BigDecimal;
import java.util.List;

public record AdminMonthlyRevenueResponse(
    String currency,
    List<MonthRevenue> data
) {
    public record MonthRevenue(String month, BigDecimal revenue) {}
}
