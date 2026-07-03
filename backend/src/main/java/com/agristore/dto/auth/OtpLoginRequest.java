package com.agristore.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record OtpLoginRequest(
        @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$") String phone,
        @NotBlank @Pattern(regexp = "^\\d{6}$") String otp
) {}
