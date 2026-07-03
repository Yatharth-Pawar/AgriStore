package com.agristore.service;

import com.agristore.domain.entity.ServiceablePincode;
import com.agristore.repository.ServiceablePincodeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PincodeServiceTest {

    @Mock
    private ServiceablePincodeRepository pincodeRepository;

    @InjectMocks
    private PincodeService pincodeService;

    @Test
    void checkServiceability_returnsTrueForValidPincode() {
        ServiceablePincode pincode = ServiceablePincode.builder()
                .pincode("411001")
                .city("Pune")
                .state("Maharashtra")
                .deliveryCharge(new BigDecimal("30.00"))
                .estimatedDeliveryDays(2)
                .build();

        when(pincodeRepository.findByPincodeAndActiveTrue("411001"))
                .thenReturn(Optional.of(pincode));

        Map<String, Object> result = pincodeService.checkServiceability("411001");

        assertEquals(true, result.get("serviceable"));
        assertEquals("Pune", result.get("city"));
    }

    @Test
    void checkServiceability_returnsFalseForInvalidPincode() {
        when(pincodeRepository.findByPincodeAndActiveTrue("999999"))
                .thenReturn(Optional.empty());

        Map<String, Object> result = pincodeService.checkServiceability("999999");

        assertEquals(false, result.get("serviceable"));
    }
}
