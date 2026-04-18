package org.example.erpbackend.controller;

import lombok.RequiredArgsConstructor;
import org.example.erpbackend.entity.Transaction;
import org.example.erpbackend.repository.TransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounting")
@RequiredArgsConstructor
public class AccountingController {
    private final TransactionRepository transactionRepository;

    @GetMapping("/transactions")
    public ResponseEntity<List<Transaction>> getAllTransactions() {
        return ResponseEntity.ok(transactionRepository.findAll());
    }

    @PostMapping("/transactions")
    public ResponseEntity<Transaction> createTransaction(@RequestBody Transaction transaction) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transactionRepository.save(transaction));
    }

    @GetMapping("/summary/monthly")
    public ResponseEntity<Map<String, Object>> getMonthlySummary(@RequestParam int month, @RequestParam int year) {
        List<Object[]> results = transactionRepository.getMonthlySummary(month, year);
        Map<String, Object> response = new HashMap<>(); // Standard map instead of Map.of() since length is variable
        for (Object[] r : results) {
            response.put(((Transaction.Type) r[0]).name(), r[1]);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/breakdown")
    public ResponseEntity<Map<String, Object>> getCategoryBreakdown(@RequestParam Transaction.Type type) {
        List<Object[]> results = transactionRepository.getCategoryBreakdown(type);
        Map<String, Object> response = new HashMap<>();
        for (Object[] r : results) {
            response.put((String) r[0], r[1]);
        }
        return ResponseEntity.ok(response);
    }
}
