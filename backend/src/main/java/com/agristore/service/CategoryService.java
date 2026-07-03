package com.agristore.service;

import com.agristore.domain.entity.Category;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Cacheable("categories")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> listActive(String lang) {
        return categoryRepository.findByActiveTrueOrderBySortOrderAsc().stream()
                .map(c -> toMap(c, lang))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getBySlug(String slug, String lang) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> AgriStoreException.notFound("Category not found"));
        return toMap(category, lang);
    }

    private Map<String, Object> toMap(Category c, String lang) {
        String name = switch (lang != null ? lang : "en") {
            case "hi" -> c.getNameHi() != null ? c.getNameHi() : c.getNameEn();
            case "mr" -> c.getNameMr() != null ? c.getNameMr() : c.getNameEn();
            default -> c.getNameEn();
        };
        return Map.of(
                "id", c.getId(),
                "slug", c.getSlug(),
                "name", name,
                "imageUrl", c.getImageUrl() != null ? c.getImageUrl() : "",
                "sortOrder", c.getSortOrder()
        );
    }
}
