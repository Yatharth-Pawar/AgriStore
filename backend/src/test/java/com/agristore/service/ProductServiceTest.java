package com.agristore.service;

import com.agristore.domain.entity.ProductVariant;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.ProductVariantRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private com.agristore.repository.ProductRepository productRepository;

    @Mock
    private com.agristore.repository.StockAlertRepository stockAlertRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void updateStock_decreasesQuantitySuccessfully() {
        ReflectionTestUtils.setField(productService, "defaultLowThreshold", 10);

        ProductVariant variant = ProductVariant.builder()
                .id(1L)
                .sku("NEEM-10ML")
                .stockQuantity(50)
                .lowStockThreshold(10)
                .price(new BigDecimal("49.00"))
                .build();

        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(variantRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        ProductVariant result = productService.updateStock(1L, -5);

        assertEquals(45, result.getStockQuantity());
        verify(variantRepository).save(variant);
    }

    @Test
    void updateStock_throwsWhenInsufficientStock() {
        ProductVariant variant = ProductVariant.builder()
                .id(1L)
                .sku("NEEM-10ML")
                .stockQuantity(3)
                .build();

        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));

        AgriStoreException ex = assertThrows(AgriStoreException.class,
                () -> productService.updateStock(1L, -10));

        assertEquals("BAD_REQUEST", ex.getCode());
        assertTrue(ex.getMessage().contains("Insufficient stock"));
    }

    @Test
    void updateStock_createsLowStockAlert() {
        ReflectionTestUtils.setField(productService, "defaultLowThreshold", 10);

        ProductVariant variant = ProductVariant.builder()
                .id(1L)
                .sku("NEEM-10ML")
                .stockQuantity(15)
                .lowStockThreshold(10)
                .price(new BigDecimal("49.00"))
                .build();

        when(variantRepository.findById(1L)).thenReturn(Optional.of(variant));
        when(variantRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        productService.updateStock(1L, -8);

        verify(stockAlertRepository).save(any());
    }
}
