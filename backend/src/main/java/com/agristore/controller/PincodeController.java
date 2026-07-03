package com.agristore.controller;

import com.agristore.service.PincodeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/pincodes")
@RequiredArgsConstructor
@Tag(name = "Pincode Serviceability")
public class PincodeController {

    private final PincodeService pincodeService;

    @GetMapping("/check/{pincode}")
    @Operation(summary = "Check if pincode is serviceable")
    public ResponseEntity<Map<String, Object>> check(@PathVariable String pincode) {
        return ResponseEntity.ok(pincodeService.checkServiceability(pincode));
    }
}
