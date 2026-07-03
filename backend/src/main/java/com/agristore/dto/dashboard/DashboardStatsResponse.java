package com.agristore.dto.dashboard;

import java.math.BigDecimal;
import java.util.Map;

public record DashboardStatsResponse(
        long totalOrders,
        long pendingOrders,
        long deliveredOrders,
        BigDecimal totalRevenue,
        BigDecimal revenueThisMonth,
        long lowStockAlerts,
        long activeProducts,
        long activeCustomers,
        Map<String, Long> ordersByStatus
) {}
