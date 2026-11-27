package app.dto;

import java.util.List;

public record AuthUsersRequest(
    List<Long> userIds
) {}