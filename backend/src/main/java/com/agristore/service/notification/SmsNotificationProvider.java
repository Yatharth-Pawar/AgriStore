package com.agristore.service.notification;

public interface SmsNotificationProvider {
    void sendSms(String phone, String message);
    String getProviderName();
}
