package com.agristore.repository;

import com.agristore.domain.entity.ServiceablePincode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ServiceablePincodeRepository extends JpaRepository<ServiceablePincode, Long> {
    Optional<ServiceablePincode> findByPincodeAndActiveTrue(String pincode);
    boolean existsByPincodeAndActiveTrue(String pincode);
}
