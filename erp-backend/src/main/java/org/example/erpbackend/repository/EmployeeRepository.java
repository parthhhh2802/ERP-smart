package org.example.erpbackend.repository;

import org.example.erpbackend.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Page<Employee> findByFirstNameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(String firstName, String department, Pageable pageable);
    
    @Query("SELECT e.department, count(e) FROM Employee e GROUP BY e.department")
    List<Object[]> countByDepartment();
    
    long countByStatus(Employee.Status status);
}
