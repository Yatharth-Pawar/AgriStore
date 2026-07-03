package com.agristore.dto.order;

import com.agristore.domain.enums.OrderStatus;
import com.agristore.domain.enums.PaymentStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record CreateOrderRequest(
        @NotEmpty @Valid List<OrderItemRequest> items,
        @NotBlank String shippingLine1,
        String shippingLine2,
        @NotBlank String shippingCity,
        @NotBlank String shippingState,
        @NotBlank @Pattern(regexp = "^\\d{6}$") String shippingPincode,
        @NotBlank String shippingPhone,
        Double shippingLatitude,
        Double shippingLongitude,
        String notes,
        String paymentMethod
) {}
