package com.agristore.controller;

import com.agristore.domain.enums.OrderStatus;
import com.agristore.service.DeliveryService;
import com.agristore.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@Tag(name = "Delivery & Payments")
public class DeliveryPaymentController {

    private final DeliveryService deliveryService;
    private final PaymentService paymentService;

    @GetMapping("/api/v1/delivery/assignments")
    @Operation(summary = "Get delivery assignments for current delivery boy")
    public ResponseEntity<?> myDeliveries(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(deliveryService.getMyDeliveries(pageable));
    }

    @PatchMapping("/api/v1/delivery/assignments/{id}/status")
    @Operation(summary = "Update delivery status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        return ResponseEntity.ok(deliveryService.updateDeliveryStatus(id, status));
    }

    @PostMapping("/api/v1/payments/create/{orderId}")
    @Operation(summary = "Create Razorpay payment order")
    public ResponseEntity<Map<String, Object>> createPayment(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.createPaymentOrder(orderId));
    }

    @PostMapping("/api/v1/payments/verify")
    @Operation(summary = "Verify Razorpay payment")
    public ResponseEntity<Map<String, String>> verifyPayment(@RequestBody Map<String, String> body) {
        paymentService.verifyPayment(
                body.get("razorpay_order_id"),
                body.get("razorpay_payment_id"),
                body.get("razorpay_signature"));
        return ResponseEntity.ok(Map.of("message", "Payment verified"));
    }

    @PostMapping("/api/v1/payments/mock/{orderId}")
    @Operation(summary = "Mock payment capture for testing")
    public ResponseEntity<Map<String, String>> mockPayment(@PathVariable Long orderId) {
        paymentService.mockCapture(orderId);
        return ResponseEntity.ok(Map.of("message", "Payment captured (mock)"));
    }

    @PostMapping("/api/v1/payments/webhook")
    @Operation(summary = "Razorpay webhook endpoint")
    public ResponseEntity<Void> webhook(@RequestBody String payload) {
        return ResponseEntity.ok().build();
    }
}
