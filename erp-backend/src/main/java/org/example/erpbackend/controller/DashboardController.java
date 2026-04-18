package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.Customer;
import org.example.erpbackend.entity.Employee;
import org.example.erpbackend.entity.Invoice;
import org.example.erpbackend.repository.CustomerRepository;
import org.example.erpbackend.repository.EmployeeRepository;
import org.example.erpbackend.repository.InvoiceRepository;
import org.example.erpbackend.repository.ProductRepository;
import org.example.erpbackend.repository.SupplierRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final EmployeeRepository employeeRepository;
    private final InvoiceRepository invoiceRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("totalCustomers", customerRepository.count());
        stats.put("activeCustomers", customerRepository.countByStatus(Customer.Status.ACTIVE));
        
        stats.put("totalProducts", productRepository.count());
        stats.put("lowStockCount", productRepository.countLowStockProducts());

        stats.put("totalSuppliers", supplierRepository.count());
        
        stats.put("totalEmployees", employeeRepository.count());
        stats.put("activeEmployees", employeeRepository.countByStatus(Employee.Status.ACTIVE));
        
        stats.put("totalInvoices", invoiceRepository.count());
        stats.put("paidInvoices", invoiceRepository.countByStatus(Invoice.Status.PAID));
        
        stats.put("totalRevenue", invoiceRepository.sumTotalPaidRevenue());
        
        return ResponseEntity.ok(stats);
    }
}
