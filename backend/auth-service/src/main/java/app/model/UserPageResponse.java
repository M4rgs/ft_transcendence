package app.model;

import org.springframework.data.domain.Page;
import java.util.List;

public record UserPageResponse(List<UserView> data, long total, int page, int size) {

    public static UserPageResponse from(Page<User> p) {
        return new UserPageResponse(
            p.getContent().stream().map(UserView::from).toList(),
            p.getTotalElements(),
            p.getNumber(),
            p.getSize()
        );
    }
}