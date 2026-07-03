package com.agristore.controller;

import com.agristore.domain.enums.OrderStatus;
import com.agristore.dto.common.PageResponse;
import com.agristore.dto.order.CreateOrderRequest;
import com.agristore.dto.order.OrderDetailResponse;
import com.agristore.dto.order.OrderResponse;
import com.agristore.service.OrderService;
import com.agristore.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@Tag(name = "Orders")
public class OrderController {

    private final OrderService orderService;
    private final SecurityUtils securityUtils;

    @PostMapping
    @Operation(summary = "Create a new order")
    public ResponseEntity<OrderDetailResponse> create(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    @GetMapping
    @Operation(summary = "Get current user's orders")
    public ResponseEntity<PageResponse<OrderResponse>> myOrders(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(PageResponse.from(orderService.getMyOrders(pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order by ID")
    public ResponseEntity<OrderDetailResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderDetail(id));
    }

    @GetMapping("/delivery/mine")
    @PreAuthorize("hasAnyRole('ADMIN', 'DELIVERY_BOY')")
    @Operation(summary = "Get orders assigned to current delivery person")
    public ResponseEntity<PageResponse<OrderDetailResponse>> deliveryOrders(
            @PageableDefault(size = 50) Pageable pageable) {
        Long userId = securityUtils.getCurrentUserId();
        return ResponseEntity.ok(PageResponse.from(orderService.getDeliveryOrders(userId, pageable)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DELIVERY_BOY')")
    @Operation(summary = "Update order status")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        OrderStatus status = OrderStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }
}
