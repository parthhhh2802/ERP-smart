package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.PurchaseOrder;
import org.example.erpbackend.repository.PurchaseOrderRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/purchase-orders")
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderRepository purchaseOrderRepository;

    public record PurchaseOrderRequest(
            String poNumber,
            String status,
            BigDecimal total,
            LocalDate orderDate,
            LocalDate expectedDate,
            String notes
    ) {}

    @GetMapping
    public ResponseEntity<Page<PurchaseOrder>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search
    ) {
        if (search == null || search.isBlank()) {
            return ResponseEntity.ok(purchaseOrderRepository.findAll(PageRequest.of(page, size)));
        }
        return ResponseEntity.ok(purchaseOrderRepository.findByPoNumberContainingIgnoreCase(search, PageRequest.of(page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrder> getById(@PathVariable Long id) {
        return purchaseOrderRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<PurchaseOrder> create(@RequestBody PurchaseOrderRequest request) {
        PurchaseOrder po = PurchaseOrder.builder()
                .poNumber(request.poNumber())
                .total(request.total() != null ? request.total() : BigDecimal.ZERO)
                .orderDate(request.orderDate() != null ? request.orderDate() : LocalDate.now())
                .expectedDate(request.expectedDate())
                .notes(request.notes())
                .build();

        if (request.status() != null && !request.status().isBlank()) {
            po.setStatus(parseStatus(request.status()));
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(purchaseOrderRepository.save(po));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PurchaseOrder> update(@PathVariable Long id, @RequestBody PurchaseOrderRequest request) {
        return purchaseOrderRepository.findById(id).map(po -> {
            po.setPoNumber(request.poNumber());
            po.setTotal(request.total() != null ? request.total() : BigDecimal.ZERO);
            po.setOrderDate(request.orderDate());
            po.setExpectedDate(request.expectedDate());
            po.setNotes(request.notes());

            if (request.status() != null && !request.status().isBlank()) {
                po.setStatus(parseStatus(request.status()));
            }

            return ResponseEntity.ok(purchaseOrderRepository.save(po));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!purchaseOrderRepository.existsById(id)) return ResponseEntity.notFound().build();
        purchaseOrderRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private PurchaseOrder.Status parseStatus(String status) {
        String v = status.trim().toUpperCase();
        return switch (v) {
            case "DRAFT" -> PurchaseOrder.Status.DRAFT;
            case "SENT" -> PurchaseOrder.Status.SENT;
            case "RECEIVED" -> PurchaseOrder.Status.RECEIVED;
            case "CANCELLED" -> PurchaseOrder.Status.CANCELLED;
            default -> PurchaseOrder.Status.DRAFT;
        };
    }
}
