package com.agristore.service.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@ConditionalOnProperty(name = "agristore.notification.sms-provider", havingValue = "console", matchIfMissing = true)
public class ConsoleSmsProvider implements SmsProvider {

    @Override
    public void sendSms(String phone, String message) {
        log.info("[SMS -> {}] {}", phone, message);
    }

    @Override
    public String getProviderName() {
        return "console";
    }
}
