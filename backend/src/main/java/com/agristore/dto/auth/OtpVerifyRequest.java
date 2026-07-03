package com.agristore.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record OtpVerifyRequest(
        @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$") String phone,
        @NotBlank @Size(min = 4, max = 8) String otp,
        @NotBlank String purpose
) {}
