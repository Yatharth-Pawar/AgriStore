package com.agristore.service;

import com.agristore.domain.entity.DeliveryAssignment;
import com.agristore.domain.entity.Order;
import com.agristore.domain.entity.User;
import com.agristore.domain.enums.OrderStatus;
import com.agristore.domain.enums.RoleType;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.DeliveryAssignmentRepository;
import com.agristore.repository.OrderRepository;
import com.agristore.repository.UserRepository;
import com.agristore.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class DeliveryService {

    private final DeliveryAssignmentRepository assignmentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;
    private final AuditService auditService;

    @Transactional
    public DeliveryAssignment assignDelivery(Long orderId, Long deliveryBoyId, String notes) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> AgriStoreException.notFound("Order not found"));

        if (order.getDeliveryAssignment() != null) {
            throw AgriStoreException.conflict("Order already assigned");
        }

        User deliveryBoy = userRepository.findById(deliveryBoyId)
                .orElseThrow(() -> AgriStoreException.notFound("Delivery boy not found"));

        if (!deliveryBoy.getRoles().contains(RoleType.ROLE_DELIVERY_BOY)) {
            throw AgriStoreException.badRequest("User is not a delivery boy");
        }

        Long adminId = securityUtils.getCurrentUserId();
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> AgriStoreException.notFound("Admin not found"));

        DeliveryAssignment assignment = DeliveryAssignment.builder()
                .order(order)
                .deliveryBoy(deliveryBoy)
                .assignedBy(admin)
                .deliveryStatus(OrderStatus.ASSIGNED)
                .notes(notes)
                .build();

        order.setStatus(OrderStatus.ASSIGNED);
        order.setDeliveryAssignment(assignment);
        orderRepository.save(order);

        auditService.log(admin.getEmail(), "DELIVERY_ASSIGNED", "Order", orderId,
                "Assigned to " + deliveryBoy.getFullName(), null);

        return assignmentRepository.save(assignment);
    }

    @Transactional
    public DeliveryAssignment updateDeliveryStatus(Long assignmentId, OrderStatus status) {
        DeliveryAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> AgriStoreException.notFound("Assignment not found"));

        assignment.setDeliveryStatus(status);
        Order order = assignment.getOrder();
        order.setStatus(status);

        if (status == OrderStatus.OUT_FOR_DELIVERY) {
            assignment.setPickedUpAt(Instant.now());
        } else if (status == OrderStatus.DELIVERED) {
            assignment.setDeliveredAt(Instant.now());
        }

        orderRepository.save(order);
        return assignmentRepository.save(assignment);
    }

    @Transactional(readOnly = true)
    public Page<DeliveryAssignment> getMyDeliveries(Pageable pageable) {
        Long userId = securityUtils.getCurrentUserId();
        return assignmentRepository.findByDeliveryBoyId(userId, pageable);
    }
}
