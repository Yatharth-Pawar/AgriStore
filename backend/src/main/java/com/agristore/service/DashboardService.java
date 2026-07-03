package com.agristore.service;

import com.agristore.domain.enums.OrderStatus;
import com.agristore.dto.dashboard.DashboardStatsResponse;
import com.agristore.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final StockAlertRepository stockAlertRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        Instant monthStart = Instant.now().minus(30, ChronoUnit.DAYS);

        Map<String, Long> ordersByStatus = Arrays.stream(OrderStatus.values())
                .collect(Collectors.toMap(
                        Enum::name,
                        s -> orderRepository.findByStatus(s, org.springframework.data.domain.Pageable.unpaged())
                                .getTotalElements()));

        return new DashboardStatsResponse(
                orderRepository.count(),
                orderRepository.findByStatus(OrderStatus.PENDING,
                        org.springframework.data.domain.Pageable.unpaged()).getTotalElements(),
                orderRepository.findByStatus(OrderStatus.DELIVERED,
                        org.springframework.data.domain.Pageable.unpaged()).getTotalElements(),
                orderRepository.sumDeliveredRevenueSince(Instant.EPOCH),
                orderRepository.sumDeliveredRevenueSince(monthStart),
                stockAlertRepository.findByAcknowledgedFalseOrderByCreatedAtDesc(
                        org.springframework.data.domain.Pageable.unpaged()).getTotalElements(),
                productRepository.count(),
                userRepository.count(),
                ordersByStatus
        );
    }
}
