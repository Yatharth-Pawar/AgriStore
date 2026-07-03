package com.agristore.service;

import com.agristore.domain.entity.Order;
import com.agristore.domain.enums.OrderStatus;
import com.agristore.domain.enums.PaymentStatus;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.OrderRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;

@Slf4j
@Service
public class PaymentService {

    private final OrderRepository orderRepository;
    private final RazorpayClient razorpayClient;
    private final boolean razorpayEnabled;

    public PaymentService(
            OrderRepository orderRepository,
            @Value("${agristore.razorpay.key-id:}") String keyId,
            @Value("${agristore.razorpay.key-secret:}") String keySecret) throws RazorpayException {
        this.orderRepository = orderRepository;
        if (keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank()) {
            this.razorpayClient = new RazorpayClient(keyId, keySecret);
            this.razorpayEnabled = true;
        } else {
            this.razorpayClient = null;
            this.razorpayEnabled = false;
            log.warn("Razorpay not configured - payments will run in mock mode");
        }
    }

    @Transactional
    public Map<String, Object> createPaymentOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));

        if (!razorpayEnabled) {
            return Map.of(
                    "mock", true,
                    "orderId", order.getId(),
                    "amount", order.getTotalAmount().multiply(BigDecimal.valueOf(100)).intValue(),
                    "currency", "INR",
                    "message", "Configure Razorpay keys for live payments"
            );
        }

        try {
            JSONObject options = new JSONObject();
            options.put("amount", order.getTotalAmount().multiply(BigDecimal.valueOf(100)).intValue());
            options.put("currency", "INR");
            options.put("receipt", order.getOrderNumber());

            com.razorpay.Order razorpayOrder = razorpayClient.orders.create(options);
            order.setRazorpayOrderId(razorpayOrder.get("id"));
            orderRepository.save(order);

            return Map.of(
                    "razorpayOrderId", razorpayOrder.get("id"),
                    "amount", razorpayOrder.get("amount"),
                    "currency", razorpayOrder.get("currency")
            );
        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed", e);
            throw AgriStoreException.badRequest("Payment initiation failed");
        }
    }

    @Transactional
    public void verifyPayment(String razorpayOrderId, String razorpayPaymentId, String signature) {
        Order order = orderRepository.findAll().stream()
                .filter(o -> razorpayOrderId.equals(o.getRazorpayOrderId()))
                .findFirst()
                .orElseThrow(() -> AgriStoreException.notFound("Order not found for payment"));

        order.setRazorpayPaymentId(razorpayPaymentId);
        order.setPaymentStatus(PaymentStatus.CAPTURED);
        order.setStatus(OrderStatus.CONFIRMED);
        orderRepository.save(order);
    }

    @Transactional
    public void mockCapture(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));
        order.setPaymentStatus(PaymentStatus.CAPTURED);
        order.setStatus(OrderStatus.CONFIRMED);
        orderRepository.save(order);
    }
}
