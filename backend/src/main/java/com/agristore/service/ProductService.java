package com.agristore.service;

import com.agristore.domain.entity.Product;
import com.agristore.domain.entity.ProductVariant;
import com.agristore.domain.enums.StockAlertType;
import com.agristore.domain.entity.StockAlert;
import com.agristore.domain.entity.Category;
import com.agristore.dto.product.CreateProductRequest;
import com.agristore.dto.product.ProductResponse;
import com.agristore.dto.product.ProductVariantResponse;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.ProductRepository;
import com.agristore.repository.ProductVariantRepository;
import com.agristore.repository.StockAlertRepository;
import com.agristore.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final StockAlertRepository stockAlertRepository;
    private final CategoryRepository categoryRepository;

    @Value("${agristore.stock.low-threshold:10}")
    private int defaultLowThreshold;

    @Transactional(readOnly = true)
    public ProductResponse getByIdOrSlug(String idOrSlug, String lang) {
        try {
            Long id = Long.parseLong(idOrSlug);
            Product product = productRepository.findById(id)
                    .filter(Product::isActive)
                    .orElseThrow(() -> AgriStoreException.notFound("Product not found"));
            return toResponse(product, lang);
        } catch (NumberFormatException e) {
            return getBySlug(idOrSlug, lang);
        }
    }

    @Cacheable(value = "products", key = "#slug + '-' + #lang")
    @Transactional(readOnly = true)
    public ProductResponse getBySlug(String slug, String lang) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> AgriStoreException.notFound("Product not found"));
        return toResponse(product, lang);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> list(Pageable pageable, Long categoryId, String search, String lang) {
        Page<Product> products;
        if (search != null && !search.isBlank()) {
            products = productRepository.search(search, pageable);
        } else if (categoryId != null) {
            products = productRepository.findByCategoryIdAndActiveTrue(categoryId, pageable);
        } else {
            products = productRepository.findByActiveTrue(pageable);
        }
        return products.map(p -> toResponse(p, lang));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> featured(Pageable pageable, String lang) {
        return productRepository.findByFeaturedTrueAndActiveTrue(pageable)
                .map(p -> toResponse(p, lang));
    }

    @CacheEvict(value = "products", allEntries = true)
    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> AgriStoreException.notFound("Category not found"));

        String slug = request.nameEn().toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        if (productRepository.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis();
        }

        Product product = Product.builder()
                .slug(slug)
                .nameEn(request.nameEn())
                .nameHi(request.nameHi())
                .nameMr(request.nameMr())
                .descriptionEn(request.descriptionEn())
                .descriptionHi(request.descriptionHi())
                .descriptionMr(request.descriptionMr())
                .brand(request.brand())
                .category(category)
                .featured(request.featured())
                .build();

        for (CreateProductRequest.VariantInput v : request.variants()) {
            ProductVariant variant = ProductVariant.builder()
                    .sku(v.sku())
                    .label(v.label())
                    .price(v.price())
                    .mrp(v.mrp())
                    .stockQuantity(v.stockQuantity())
                    .lowStockThreshold(v.lowStockThreshold() > 0 ? v.lowStockThreshold() : defaultLowThreshold)
                    .imageUrls(v.imageUrls() != null ? v.imageUrls() : List.of())
                    .product(product)
                    .build();
            product.getVariants().add(variant);
        }

        productRepository.save(product);
        return toResponse(product, "en");
    }

    @CacheEvict(value = "products", allEntries = true)
    @Transactional
    public ProductVariant updateStock(Long variantId, int quantityChange) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> AgriStoreException.notFound("Variant not found"));
        int newQty = variant.getStockQuantity() + quantityChange;
        if (newQty < 0) {
            throw AgriStoreException.badRequest("Insufficient stock for SKU: " + variant.getSku());
        }
        variant.setStockQuantity(newQty);
        checkStockAlert(variant);
        return variantRepository.save(variant);
    }

    @Transactional
    public void reserveStock(Long variantId, int quantity) {
        updateStock(variantId, -quantity);
    }

    private void checkStockAlert(ProductVariant variant) {
        int qty = variant.getStockQuantity();
        int threshold = variant.getLowStockThreshold() > 0
                ? variant.getLowStockThreshold() : defaultLowThreshold;

        StockAlertType type = null;
        if (qty == 0) {
            type = StockAlertType.OUT_OF_STOCK;
        } else if (qty <= threshold) {
            type = StockAlertType.LOW_STOCK;
        }

        if (type != null) {
            StockAlert alert = StockAlert.builder()
                    .variant(variant)
                    .alertType(type)
                    .stockQuantity(qty)
                    .build();
            stockAlertRepository.save(alert);
        }
    }

    public ProductResponse toResponse(Product product, String lang) {
        String name = resolveLocalized(product.getNameEn(), product.getNameHi(), product.getNameMr(), lang);
        String description = resolveLocalized(product.getDescriptionEn(), product.getDescriptionHi(),
                product.getDescriptionMr(), lang);

        List<ProductVariantResponse> variants = product.getVariants().stream()
                .filter(ProductVariant::isActive)
                .map(v -> new ProductVariantResponse(
                        v.getId(), v.getSku(), v.getLabel(), v.getPrice(), v.getMrp(),
                        v.getStockQuantity(), v.isActive(), v.getImageUrls() != null ? new java.util.ArrayList<>(v.getImageUrls()) : List.of(), v.getWeightKg()))
                .toList();

        return new ProductResponse(
                product.getId(), product.getSlug(), name, description, product.getBrand(),
                product.getCategory().getId(), product.getCategory().getNameEn(),
                product.isFeatured(), product.getAverageRating(), product.getReviewCount(),
                variants, product.getCreatedAt());
    }

    private String resolveLocalized(String en, String hi, String mr, String lang) {
        return switch (lang != null ? lang : "en") {
            case "hi" -> hi != null ? hi : en;
            case "mr" -> mr != null ? mr : en;
            default -> en;
        };
    }
}
