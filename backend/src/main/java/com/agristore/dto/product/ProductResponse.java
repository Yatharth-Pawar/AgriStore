package com.agristore.dto.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductResponse(
        Long id,
        String slug,
        String name,
        String description,
        String brand,
        Long categoryId,
        String categoryName,
        boolean featured,
        BigDecimal averageRating,
        int reviewCount,
        List<ProductVariantResponse> variants,
        Instant createdAt
) {}
