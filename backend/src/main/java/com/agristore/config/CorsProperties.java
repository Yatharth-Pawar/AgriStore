package com.agristore.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "agristore.cors")
@Getter
@Setter
public class CorsProperties {
    private String allowedOrigins;
}
