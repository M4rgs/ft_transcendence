package app.model;

import java.util.List;
import app.dto.UserView;

public record UserPageResponse(
    List<UserView> data,
    long total,
    int page,
    int size
) {}