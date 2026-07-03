package com.agristore.dto.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public record CreateProductRequest(
        @NotBlank String nameEn,
        String nameHi,
        String nameMr,
        @NotBlank String descriptionEn,
        String descriptionHi,
        String descriptionMr,
        String brand,
        @NotNull Long categoryId,
        boolean featured,
        @NotEmpty @Valid List<VariantInput> variants
) {
    public record VariantInput(
            @NotBlank String sku,
            @NotBlank String label,
            @NotNull BigDecimal price,
            @NotNull BigDecimal mrp,
            int stockQuantity,
            int lowStockThreshold,
            List<String> imageUrls
    ) {}
}
