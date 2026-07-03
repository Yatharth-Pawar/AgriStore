package com.agristore.dto.order;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        String sku,
        String productName,
        String variantLabel,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice,
        String imageUrl
) {}
