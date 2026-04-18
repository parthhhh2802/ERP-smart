package org.example.erpbackend.repository;

import org.example.erpbackend.entity.PurchaseOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    Page<PurchaseOrder> findByPoNumberContainingIgnoreCase(String poNumber, Pageable pageable);
}
