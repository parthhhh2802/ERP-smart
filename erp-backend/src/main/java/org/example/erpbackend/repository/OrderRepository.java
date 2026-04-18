package org.example.erpbackend.repository;

import org.example.erpbackend.entity.SalesOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<SalesOrder, Long> {
    Page<SalesOrder> findByOrderNumberContainingIgnoreCase(String number, Pageable pageable);
}
