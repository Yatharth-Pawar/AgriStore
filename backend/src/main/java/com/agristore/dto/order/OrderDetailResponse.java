package com.agristore.dto.order;

import com.agristore.domain.enums.OrderStatus;
import com.agristore.domain.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderDetailResponse(
        Long id,
        String orderNumber,
        OrderStatus status,
        PaymentStatus paymentStatus,
        String paymentMethod,
        BigDecimal subtotal,
        BigDecimal taxAmount,
        BigDecimal deliveryCharge,
        BigDecimal totalAmount,
        String shippingLine1,
        String shippingLine2,
        String shippingCity,
        String shippingState,
        String shippingPincode,
        String shippingPhone,
        Double shippingLatitude,
        Double shippingLongitude,
        Long customerId,
        String customerName,
        Long assignedToId,
        String assignedToName,
        List<OrderItemResponse> items,
        Instant createdAt
) {}
