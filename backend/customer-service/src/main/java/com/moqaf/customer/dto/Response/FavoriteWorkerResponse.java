package com.moqaf.customer.dto.Response;

import java.time.LocalDateTime;

public record FavoriteWorkerResponse(
    Long favoriteId,
    Long customerId,
    Long workerId,
    LocalDateTime createdAt,
    Object worker
) {}