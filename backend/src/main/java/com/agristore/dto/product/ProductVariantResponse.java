package com.agristore.dto.product;

import java.math.BigDecimal;
import java.util.List;

public record ProductVariantResponse(
        Long id,
        String sku,
        String label,
        BigDecimal price,
        BigDecimal mrp,
        int stockQuantity,
        boolean active,
        List<String> imageUrls,
        BigDecimal weightKg
) {}
