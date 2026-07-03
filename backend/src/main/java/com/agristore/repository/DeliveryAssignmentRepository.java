package com.agristore.repository;

import com.agristore.domain.entity.DeliveryAssignment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> {
    Page<DeliveryAssignment> findByDeliveryBoyId(Long deliveryBoyId, Pageable pageable);
}
