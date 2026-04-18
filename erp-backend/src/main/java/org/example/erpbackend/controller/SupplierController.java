package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.Supplier;
import org.example.erpbackend.repository.SupplierRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
public class SupplierController {
    private final SupplierRepository supplierRepository;

    @GetMapping
    public ResponseEntity<Page<Supplier>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search) {
        if (search.isEmpty()) {
            return ResponseEntity.ok(supplierRepository.findAll(PageRequest.of(page, size)));
        } else {
            return ResponseEntity.ok(supplierRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, PageRequest.of(page, size)));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Supplier> getById(@PathVariable Long id) {
        return supplierRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Supplier> create(@RequestBody Supplier supplier) {
        return ResponseEntity.status(HttpStatus.CREATED).body(supplierRepository.save(supplier));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Supplier> update(@PathVariable Long id, @RequestBody Supplier supplierDetails) {
        return supplierRepository.findById(id).map(s -> {
            s.setName(supplierDetails.getName());
            s.setEmail(supplierDetails.getEmail());
            s.setPhone(supplierDetails.getPhone());
            s.setCompany(supplierDetails.getCompany());
            s.setAddress(supplierDetails.getAddress());
            s.setContactPerson(supplierDetails.getContactPerson());
            s.setStatus(supplierDetails.getStatus());
            return ResponseEntity.ok(supplierRepository.save(s));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!supplierRepository.existsById(id)) return ResponseEntity.notFound().build();
        supplierRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
