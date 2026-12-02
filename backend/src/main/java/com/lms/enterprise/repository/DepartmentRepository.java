package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByOrganizationIdAndDeletedFalse(Long organizationId);
}
