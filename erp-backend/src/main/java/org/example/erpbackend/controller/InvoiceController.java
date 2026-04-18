package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.Customer;
import org.example.erpbackend.entity.Invoice;
import org.example.erpbackend.entity.InvoiceItem;
import org.example.erpbackend.entity.Product;
import org.example.erpbackend.repository.CustomerRepository;
import org.example.erpbackend.repository.InvoiceRepository;
import org.example.erpbackend.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {
    private final InvoiceRepository invoiceRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;

    public record InvoiceItemRequest(Long productId, Integer quantity) {}
    public record InvoiceRequest(Long customerId, LocalDate issueDate, LocalDate dueDate, BigDecimal taxRate, List<InvoiceItemRequest> items) {}

    @GetMapping
    public ResponseEntity<Page<Invoice>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search) {
        if (search.isEmpty()) {
            return ResponseEntity.ok(invoiceRepository.findAll(PageRequest.of(page, size)));
        } else {
            return ResponseEntity.ok(invoiceRepository.findByInvoiceNumberContainingIgnoreCase(search, PageRequest.of(page, size)));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Invoice> getById(@PathVariable Long id) {
        return invoiceRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Invoice> create(@RequestBody InvoiceRequest request) {
        Customer customer = customerRepository.findById(request.customerId()).orElseThrow();
        
        Invoice invoice = Invoice.builder()
                .customer(customer)
                .issueDate(request.issueDate() != null ? request.issueDate() : LocalDate.now())
                .dueDate(request.dueDate() != null ? request.dueDate() : LocalDate.now().plusDays(30))
                .taxRate(request.taxRate() != null ? request.taxRate() : BigDecimal.ZERO)
                .items(new ArrayList<>())
                .build();
                
        BigDecimal subtotal = BigDecimal.ZERO;
        
        for (InvoiceItemRequest itemReq : request.items()) {
            Product product = productRepository.findById(itemReq.productId()).orElseThrow();
            BigDecimal itemTotal = product.getPrice().multiply(BigDecimal.valueOf(itemReq.quantity()));
            subtotal = subtotal.add(itemTotal);
            
            InvoiceItem item = InvoiceItem.builder()
                    .invoice(invoice)
                    .product(product)
                    .quantity(itemReq.quantity())
                    .price(product.getPrice())
                    .total(itemTotal)
                    .build();
            invoice.getItems().add(item);
        }
        
        invoice.setSubtotal(subtotal);
        BigDecimal taxAmount = subtotal.multiply(invoice.getTaxRate()).divide(BigDecimal.valueOf(100));
        invoice.setTaxAmount(taxAmount);
        invoice.setTotal(subtotal.add(taxAmount));
        
        return ResponseEntity.status(HttpStatus.CREATED).body(invoiceRepository.save(invoice));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Invoice> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        return invoiceRepository.findById(id).map(invoice -> {
            if (request.containsKey("status")) {
                invoice.setStatus(Invoice.Status.valueOf(request.get("status")));
            }
            return ResponseEntity.ok(invoiceRepository.save(invoice));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        List<Object[]> stats = invoiceRepository.countByStatus();
        Map<String, Long> response = new HashMap<>(); 
        for (Object[] stat : stats) {
            response.put(((Invoice.Status) stat[0]).name(), (Long) stat[1]);
        }
        return ResponseEntity.ok(response);
    }
}
