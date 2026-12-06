package app.dto;

import java.util.List;

public record CompanyBatchRequest(List<Long> userIds) {
}
