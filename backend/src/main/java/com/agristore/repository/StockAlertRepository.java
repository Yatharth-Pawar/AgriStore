package com.agristore.repository;

import com.agristore.domain.entity.StockAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockAlertRepository extends JpaRepository<StockAlert, Long> {
    Page<StockAlert> findByAcknowledgedFalseOrderByCreatedAtDesc(Pageable pageable);
}
