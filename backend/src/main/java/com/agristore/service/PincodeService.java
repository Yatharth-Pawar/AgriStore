package com.agristore.service;

import com.agristore.repository.ServiceablePincodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class PincodeService {

    private final ServiceablePincodeRepository pincodeRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> checkServiceability(String pincode) {
        return pincodeRepository.findByPincodeAndActiveTrue(pincode)
                .map(p -> Map.<String, Object>of(
                        "serviceable", true,
                        "pincode", p.getPincode(),
                        "city", p.getCity(),
                        "state", p.getState(),
                        "deliveryCharge", p.getDeliveryCharge(),
                        "estimatedDeliveryDays", p.getEstimatedDeliveryDays() != null
                                ? p.getEstimatedDeliveryDays() : 3
                ))
                .orElse(Map.of("serviceable", false, "pincode", pincode));
    }
}
