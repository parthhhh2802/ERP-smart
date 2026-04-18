package org.example.erpbackend.repository;

import org.example.erpbackend.entity.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Page<Invoice> findByInvoiceNumberContainingIgnoreCase(String number, Pageable pageable);
    
    long countByStatus(Invoice.Status status);
    
    @Query("SELECT SUM(i.total) FROM Invoice i WHERE i.status = 'PAID'")
    BigDecimal sumTotalPaidRevenue();
    
    @Query("SELECT i.status as status, COUNT(i) as count FROM Invoice i GROUP BY i.status")
    List<Object[]> countByStatus();
}
