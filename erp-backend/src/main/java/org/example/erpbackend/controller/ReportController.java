package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.Product;
import org.example.erpbackend.repository.EmployeeRepository;
import org.example.erpbackend.repository.InvoiceRepository;
import org.example.erpbackend.repository.ProductRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final InvoiceRepository invoiceRepository;
    private final ProductRepository productRepository;
    private final EmployeeRepository employeeRepository;

    @GetMapping("/monthly-revenue")
    public ResponseEntity<Map<String, Object>> getMonthlyRevenue() {
        Map<String, Object> response = new HashMap<>();
        response.put("totalRevenue", invoiceRepository.sumTotalPaidRevenue());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/low-stock-products")
    public ResponseEntity<List<Product>> getLowStockProducts() {
        return ResponseEntity.ok(productRepository.findLowStockProducts());
    }

    @GetMapping("/employee-department-count")
    public ResponseEntity<Map<String, Long>> getEmployeeCountByDepartment() {
        List<Object[]> results = employeeRepository.countByDepartment();
        Map<String, Long> response = new HashMap<>();
        for (Object[] r : results) {
            response.put((String) r[0], (Long) r[1]);
        }
        return ResponseEntity.ok(response);
    }
}
