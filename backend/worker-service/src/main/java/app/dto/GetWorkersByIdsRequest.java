package app.dto;
import java.util.List;

public record GetWorkersByIdsRequest(List<Long> userIds) {}