package com.agristore.controller;

import com.agristore.dto.common.PageResponse;
import com.agristore.dto.product.ProductResponse;
import com.agristore.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@Tag(name = "Products")
public class ProductController {

    private final ProductService productService;

    @GetMapping
    @Operation(summary = "List products with optional category and search filters")
    public ResponseEntity<PageResponse<ProductResponse>> list(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestHeader(value = "Accept-Language", defaultValue = "en") String lang) {
        return ResponseEntity.ok(PageResponse.from(
                productService.list(pageable, categoryId, search, lang)));
    }

    @GetMapping("/featured")
    @Operation(summary = "List featured products")
    public ResponseEntity<PageResponse<ProductResponse>> featured(
            @PageableDefault(size = 8) Pageable pageable,
            @RequestHeader(value = "Accept-Language", defaultValue = "en") String lang) {
        return ResponseEntity.ok(PageResponse.from(productService.featured(pageable, lang)));
    }

    @GetMapping("/{idOrSlug}")
    @Operation(summary = "Get product by id or slug")
    public ResponseEntity<ProductResponse> getByIdOrSlug(
            @PathVariable String idOrSlug,
            @RequestHeader(value = "Accept-Language", defaultValue = "en") String lang) {
        return ResponseEntity.ok(productService.getByIdOrSlug(idOrSlug, lang));
    }
}
