package com.agristore.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Slf4j
@Service
public class CloudinaryService {

    private final Cloudinary cloudinary;
    private final boolean enabled;

    public CloudinaryService(
            @Value("${agristore.cloudinary.cloud-name:}") String cloudName,
            @Value("${agristore.cloudinary.api-key:}") String apiKey,
            @Value("${agristore.cloudinary.api-secret:}") String apiSecret) {
        if (cloudName != null && !cloudName.isBlank()) {
            this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                    "cloud_name", cloudName,
                    "api_key", apiKey,
                    "api_secret", apiSecret));
            this.enabled = true;
        } else {
            this.cloudinary = null;
            this.enabled = false;
            log.warn("Cloudinary not configured - image uploads disabled");
        }
    }

    public String uploadImage(MultipartFile file, String folder) throws IOException {
        if (!enabled) {
            return "https://placehold.co/400x400?text=AgriStore";
        }
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap("folder", "agristore/" + folder));
        return (String) uploadResult.get("secure_url");
    }
}
