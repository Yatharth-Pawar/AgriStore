package com.agristore.service;

import com.agristore.domain.entity.OtpVerification;
import com.agristore.domain.entity.User;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.OtpVerificationRepository;
import com.agristore.repository.UserRepository;
import com.agristore.service.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpVerificationRepository otpRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;

    @Value("${agristore.otp.expiry-minutes:10}")
    private int expiryMinutes;

    @Value("${agristore.otp.max-attempts:5}")
    private int maxAttempts;

    private final SecureRandom random = new SecureRandom();

    @Transactional
    public void sendOtp(String phone, String purpose) {
        String otp = String.format("%06d", random.nextInt(1_000_000));
        OtpVerification verification = OtpVerification.builder()
                .phone(phone)
                .otpHash(passwordEncoder.encode(otp))
                .expiryAt(Instant.now().plus(expiryMinutes, ChronoUnit.MINUTES))
                .purpose(purpose)
                .build();
        otpRepository.save(verification);
        notificationService.sendOtp(phone, otp);
    }

    @Transactional
    public boolean verifyOtp(String phone, String otp, String purpose) {
        OtpVerification verification = otpRepository
                .findTopByPhoneAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(phone, purpose)
                .orElseThrow(() -> AgriStoreException.badRequest("No OTP found for this phone"));

        if (verification.getExpiryAt().isBefore(Instant.now())) {
            throw AgriStoreException.badRequest("OTP has expired");
        }
        if (verification.getAttempts() >= maxAttempts) {
            throw AgriStoreException.badRequest("Maximum OTP attempts exceeded");
        }

        verification.setAttempts(verification.getAttempts() + 1);
        if (!passwordEncoder.matches(otp, verification.getOtpHash())) {
            otpRepository.save(verification);
            throw AgriStoreException.badRequest("Invalid OTP");
        }

        verification.setVerified(true);
        otpRepository.save(verification);

        if ("PHONE_VERIFY".equals(purpose)) {
            userRepository.findAll().stream()
                    .filter(u -> phone.equals(u.getPhone()))
                    .findFirst()
                    .ifPresent(u -> {
                        u.setPhoneVerified(true);
                        userRepository.save(u);
                    });
        }
        return true;
    }
}
