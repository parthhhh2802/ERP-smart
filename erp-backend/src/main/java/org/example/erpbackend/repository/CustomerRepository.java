package org.example.erpbackend.repository;

import org.example.erpbackend.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Page<Customer> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String name, String email, Pageable pageable);
    
    @Query("SELECT c.status as status, COUNT(c) as count FROM Customer c GROUP BY c.status")
    java.util.List<Object[]> countByStatus();
    
    long countByStatus(Customer.Status status);
}
