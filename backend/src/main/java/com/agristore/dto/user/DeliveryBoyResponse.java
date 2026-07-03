package com.agristore.dto.user;

public record DeliveryBoyResponse(
        Long id,
        String name,
        String phone,
        boolean active
) {}
