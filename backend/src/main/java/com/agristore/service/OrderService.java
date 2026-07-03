package com.agristore.service;

import com.agristore.domain.entity.*;
import com.agristore.domain.enums.OrderStatus;
import com.agristore.domain.enums.PaymentStatus;
import com.agristore.dto.order.*;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.*;
import com.agristore.security.SecurityUtils;
import com.agristore.service.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;
    private final ServiceablePincodeRepository pincodeRepository;
    private final ProductService productService;
    private final SecurityUtils securityUtils;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final GeocodingService geocodingService;

    private static final BigDecimal TAX_RATE = new BigDecimal("0.05");
    private static final AtomicInteger ORDER_SEQ = new AtomicInteger(1);

    @Transactional
    public OrderDetailResponse createOrder(CreateOrderRequest request) {
        Long userId = securityUtils.getCurrentUserId();
        User customer = userRepository.findById(userId)
                .orElseThrow(() -> AgriStoreException.notFound("User not found"));

        ServiceablePincode pincode = pincodeRepository.findByPincodeAndActiveTrue(request.shippingPincode())
                .orElseThrow(() -> AgriStoreException.badRequest("Delivery not available for pincode: "
                        + request.shippingPincode()));

        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> items = new ArrayList<>();

        for (OrderItemRequest itemReq : request.items()) {
            ProductVariant variant = variantRepository.findById(itemReq.variantId())
                    .orElseThrow(() -> AgriStoreException.notFound("Variant not found: " + itemReq.variantId()));

            if (variant.getStockQuantity() < itemReq.quantity()) {
                throw AgriStoreException.badRequest("Insufficient stock for " + variant.getSku());
            }

            BigDecimal lineTotal = variant.getPrice()
                    .multiply(BigDecimal.valueOf(itemReq.quantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            String imageUrl = variant.getImageUrls().isEmpty() ? null : variant.getImageUrls().get(0);
            OrderItem item = OrderItem.builder()
                    .variant(variant)
                    .sku(variant.getSku())
                    .productName(variant.getProduct().getNameEn())
                    .variantLabel(variant.getLabel())
                    .quantity(itemReq.quantity())
                    .unitPrice(variant.getPrice())
                    .totalPrice(lineTotal)
                    .imageUrl(imageUrl)
                    .build();
            items.add(item);
            productService.reserveStock(variant.getId(), itemReq.quantity());
        }

        BigDecimal taxAmount = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal deliveryCharge = pincode.getDeliveryCharge() != null
                ? pincode.getDeliveryCharge() : BigDecimal.ZERO;
        BigDecimal total = subtotal.add(taxAmount).add(deliveryCharge);

        Double latitude = request.shippingLatitude();
        Double longitude = request.shippingLongitude();
        if (latitude == null || longitude == null) {
            var coords = geocodingService.geocode(
                    request.shippingLine1(), request.shippingCity(),
                    request.shippingState(), request.shippingPincode());
            if (coords.isPresent()) {
                latitude = coords.get()[0];
                longitude = coords.get()[1];
            }
        }

        String paymentMethod = request.paymentMethod() != null && !request.paymentMethod().isBlank()
                ? request.paymentMethod().toUpperCase()
                : "COD";

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .customer(customer)
                .status(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .paymentMethod(paymentMethod)
                .subtotal(subtotal)
                .taxAmount(taxAmount)
                .deliveryCharge(deliveryCharge)
                .totalAmount(total)
                .shippingLine1(request.shippingLine1())
                .shippingLine2(request.shippingLine2())
                .shippingCity(request.shippingCity())
                .shippingState(request.shippingState())
                .shippingPincode(request.shippingPincode())
                .shippingPhone(request.shippingPhone())
                .shippingLatitude(latitude)
                .shippingLongitude(longitude)
                .notes(request.notes())
                .items(items)
                .build();

        items.forEach(i -> i.setOrder(order));
        orderRepository.save(order);

        notificationService.sendOrderConfirmation(request.shippingPhone(), order.getOrderNumber());
        auditService.log(customer.getEmail(), "ORDER_CREATED", "Order", order.getId(),
                "Order " + order.getOrderNumber(), null);

        return toDetailResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderDetailResponse getOrderDetail(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));
        return toDetailResponse(order);
    }

    @Transactional(readOnly = true)
    public Page<OrderResponse> getMyOrders(Pageable pageable) {
        Long userId = securityUtils.getCurrentUserId();
        return orderRepository.findByCustomerId(userId, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<OrderDetailResponse> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable).map(this::toDetailResponse);
    }

    @Transactional(readOnly = true)
    public Page<OrderDetailResponse> getDeliveryOrders(Long deliveryBoyId, Pageable pageable) {
        return orderRepository.findByDeliveryBoyId(deliveryBoyId, pageable).map(this::toDetailResponse);
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));
        order.setStatus(status);
        orderRepository.save(order);
        notificationService.sendDeliveryUpdate(order.getShippingPhone(),
                order.getOrderNumber(), status.name());
        return toResponse(order);
    }

    private String generateOrderNumber() {
        return "AGR-" + Year.now().getValue() + "-" + String.format("%06d", ORDER_SEQ.getAndIncrement());
    }

    public OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(i -> new OrderItemResponse(i.getId(), i.getSku(), i.getProductName(),
                        i.getVariantLabel(), i.getQuantity(), i.getUnitPrice(),
                        i.getTotalPrice(), i.getImageUrl()))
                .toList();

        return new OrderResponse(
                order.getId(), order.getOrderNumber(), order.getStatus(), order.getPaymentStatus(),
                order.getSubtotal(), order.getTaxAmount(), order.getDeliveryCharge(), order.getTotalAmount(),
                order.getShippingLine1(), order.getShippingLine2(), order.getShippingCity(),
                order.getShippingState(), order.getShippingPincode(), order.getShippingPhone(),
                order.getShippingLatitude(), order.getShippingLongitude(), items, order.getCreatedAt());
    }

    public OrderDetailResponse toDetailResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(i -> new OrderItemResponse(i.getId(), i.getSku(), i.getProductName(),
                        i.getVariantLabel(), i.getQuantity(), i.getUnitPrice(),
                        i.getTotalPrice(), i.getImageUrl()))
                .toList();

        Long assignedToId = null;
        String assignedToName = null;
        if (order.getDeliveryAssignment() != null) {
            assignedToId = order.getDeliveryAssignment().getDeliveryBoy().getId();
            assignedToName = order.getDeliveryAssignment().getDeliveryBoy().getFullName();
        }

        return new OrderDetailResponse(
                order.getId(), order.getOrderNumber(), order.getStatus(), order.getPaymentStatus(),
                order.getPaymentMethod() != null ? order.getPaymentMethod() : "COD",
                order.getSubtotal(), order.getTaxAmount(), order.getDeliveryCharge(), order.getTotalAmount(),
                order.getShippingLine1(), order.getShippingLine2(), order.getShippingCity(),
                order.getShippingState(), order.getShippingPincode(), order.getShippingPhone(),
                order.getShippingLatitude(), order.getShippingLongitude(),
                order.getCustomer().getId(), order.getCustomer().getFullName(),
                assignedToId, assignedToName, items, order.getCreatedAt());
    }
}
