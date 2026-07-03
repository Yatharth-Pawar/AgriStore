package com.agristore.service;

import com.agristore.domain.entity.RefreshToken;
import com.agristore.domain.entity.User;
import com.agristore.domain.enums.RoleType;
import com.agristore.dto.auth.*;
import com.agristore.exception.AgriStoreException;
import com.agristore.repository.RefreshTokenRepository;
import com.agristore.repository.UserRepository;
import com.agristore.security.JwtTokenProvider;
import com.agristore.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final OtpService otpService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw AgriStoreException.conflict("Email already registered");
        }
        Set<RoleType> roles = request.roles() != null && !request.roles().isEmpty()
                ? request.roles()
                : Set.of(RoleType.ROLE_CUSTOMER);

        User user = User.builder()
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .fullName(request.fullName())
                .phone(request.phone())
                .roles(roles)
                .build();
        userRepository.save(user);
        return login(new LoginRequest(request.email(), request.password()));
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> AgriStoreException.notFound("User not found"));
        UserPrincipal principal = new UserPrincipal(user);
        return buildAuthResponse(principal, user);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(request.refreshToken())
                .orElseThrow(() -> AgriStoreException.unauthorized("Invalid refresh token"));
        if (refreshToken.isRevoked() || refreshToken.getExpiryDate().isBefore(Instant.now())) {
            throw AgriStoreException.unauthorized("Refresh token expired");
        }
        User user = refreshToken.getUser();
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);
        return buildAuthResponse(new UserPrincipal(user), user);
    }

    @Transactional
    public void logout(Long userId) {
        refreshTokenRepository.deleteByUserId(userId);
    }

    public void sendOtp(OtpSendRequest request) {
        otpService.sendOtp(request.phone(), request.purpose());
    }

    public void verifyOtp(OtpVerifyRequest request) {
        otpService.verifyOtp(request.phone(), request.otp(), request.purpose());
    }

    @Transactional
    public AuthResponse loginWithOtp(OtpLoginRequest request) {
        otpService.verifyOtp(request.phone(), request.otp(), "LOGIN");

        User user = userRepository.findByPhone(request.phone())
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .email(request.phone() + "@agristore.in")
                            .password(passwordEncoder.encode(java.util.UUID.randomUUID().toString()))
                            .fullName("Customer " + request.phone().substring(6))
                            .phone(request.phone())
                            .phoneVerified(true)
                            .roles(Set.of(RoleType.ROLE_CUSTOMER))
                            .build();
                    return userRepository.save(newUser);
                });

        user.setPhoneVerified(true);
        userRepository.save(user);
        return buildAuthResponse(new UserPrincipal(user), user);
    }

    private AuthResponse buildAuthResponse(UserPrincipal principal, User user) {
        String accessToken = jwtTokenProvider.generateAccessToken(principal);
        String refreshTokenStr = jwtTokenProvider.generateRefreshToken(principal);

        RefreshToken refreshToken = RefreshToken.builder()
                .token(refreshTokenStr)
                .user(user)
                .expiryDate(Instant.now().plus(7, ChronoUnit.DAYS))
                .build();
        refreshTokenRepository.save(refreshToken);

        Set<String> roles = user.getRoles().stream()
                .map(RoleType::name)
                .collect(Collectors.toSet());

        return new AuthResponse(accessToken, refreshTokenStr, user.getId(),
                user.getEmail(), user.getFullName(), roles);
    }
}
