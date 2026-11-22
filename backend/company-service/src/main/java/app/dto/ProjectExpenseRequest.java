
package app.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class ProjectExpenseRequest {

    @NotNull(message = "Expense amount is required")
    @DecimalMin(
        value = "0.01",
        message = "Expense amount must be greater than zero"
    )
    @Digits(
        integer = 10,
        fraction = 2,
        message = "Amount must have at most 10 integer digits and 2 decimal places"
    )
    private BigDecimal amount;

    @NotBlank(message = "Expense description is required")
    @Size(
        max = 255,
        message = "Description cannot exceed 255 characters"
    )
    private String description;

    @NotNull(message = "Expense date is required")
    @PastOrPresent(message = "Expense date cannot be in the future")
    private LocalDate expenseDate;

    public BigDecimal getAmount() {
        return amount;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setExpenseDate(LocalDate expenseDate) {
        this.expenseDate = expenseDate;
    }
}
