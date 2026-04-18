package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.Customer;
import org.example.erpbackend.entity.OrderItem;
import org.example.erpbackend.entity.Product;
import org.example.erpbackend.entity.SalesOrder;
import org.example.erpbackend.repository.CustomerRepository;
import org.example.erpbackend.repository.OrderRepository;
import org.example.erpbackend.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {
    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;

    public record OrderItemRequest(Long productId, Integer quantity) {}
    public record OrderRequest(Long customerId, LocalDate orderDate, List<OrderItemRequest> items) {}

    @GetMapping
    public ResponseEntity<Page<SalesOrder>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search) {
        if (search.isEmpty()) {
            return ResponseEntity.ok(orderRepository.findAll(PageRequest.of(page, size)));
        } else {
            return ResponseEntity.ok(orderRepository.findByOrderNumberContainingIgnoreCase(search, PageRequest.of(page, size)));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesOrder> getById(@PathVariable Long id) {
        return orderRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<SalesOrder> create(@RequestBody OrderRequest request) {
        Customer customer = customerRepository.findById(request.customerId()).orElseThrow();
        
        SalesOrder order = SalesOrder.builder()
                .customer(customer)
                .orderDate(request.orderDate() != null ? request.orderDate() : LocalDate.now())
                .items(new ArrayList<>())
                .build();
                
        for (OrderItemRequest itemReq : request.items()) {
            Product product = productRepository.findById(itemReq.productId()).orElseThrow();
            
            OrderItem item = OrderItem.builder()
                    .salesOrder(order)
                    .product(product)
                    .quantity(itemReq.quantity())
                    .price(product.getPrice())
                    .build();
            order.getItems().add(item);
        }
        
        return ResponseEntity.status(HttpStatus.CREATED).body(orderRepository.save(order));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<SalesOrder> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> request) {
        return orderRepository.findById(id).map(order -> {
            if (request.containsKey("status")) {
                order.setStatus(SalesOrder.Status.valueOf(request.get("status")));
            }
            return ResponseEntity.ok(orderRepository.save(order));
        }).orElse(ResponseEntity.notFound().build());
    }
}
