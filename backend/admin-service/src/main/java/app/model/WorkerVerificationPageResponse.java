package app.model;

import java.util.List;
import app.dto.WorkerVerificationView;

public record WorkerVerificationPageResponse(
    List<WorkerVerificationView> content,
    long totalElements,
    int number,
    int size
) {}