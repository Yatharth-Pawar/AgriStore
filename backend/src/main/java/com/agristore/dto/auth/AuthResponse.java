package com.agristore.dto.auth;

import java.util.Set;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        Long userId,
        String email,
        String fullName,
        Set<String> roles
) {
    public AuthResponse(String accessToken, String refreshToken, Long userId,
                        String email, String fullName, Set<String> roles) {
        this(accessToken, refreshToken, "Bearer", userId, email, fullName, roles);
    }
}
