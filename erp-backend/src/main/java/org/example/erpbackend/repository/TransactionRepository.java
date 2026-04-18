package org.example.erpbackend.repository;

import org.example.erpbackend.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("SELECT t.type, SUM(t.amount) FROM Transaction t WHERE FUNCTION('MONTH', t.date) = :month AND FUNCTION('YEAR', t.date) = :year GROUP BY t.type")
    List<Object[]> getMonthlySummary(@Param("month") int month, @Param("year") int year);

    @Query("SELECT t.category, SUM(t.amount) FROM Transaction t WHERE t.type = :type GROUP BY t.category")
    List<Object[]> getCategoryBreakdown(@Param("type") Transaction.Type type);
}
