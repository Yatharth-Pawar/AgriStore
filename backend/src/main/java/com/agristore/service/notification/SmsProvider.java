package com.agristore.service.notification;

public interface SmsProvider {
    void sendSms(String phone, String message);
    String getProviderName();
}
