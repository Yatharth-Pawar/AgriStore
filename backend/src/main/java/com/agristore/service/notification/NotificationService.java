package com.agristore.service.notification;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final SmsProvider smsProvider;

    public void sendOtp(String phone, String otp) {
        String message = "Your AgriStore OTP is " + otp + ". Valid for 10 minutes. Do not share.";
        smsProvider.sendSms(phone, message);
    }

    public void sendOrderConfirmation(String phone, String orderNumber) {
        smsProvider.sendSms(phone, "Order " + orderNumber + " confirmed on AgriStore. Thank you!");
    }

    public void sendDeliveryUpdate(String phone, String orderNumber, String status) {
        smsProvider.sendSms(phone, "Order " + orderNumber + " status: " + status);
    }
}
