package com.moqaf.customer.dto.Response;

import java.util.List;

public record CustomerFavoritesResponse(
    List<FavoriteWorkerResponse> favorites,
    int totalFavorites
) {}