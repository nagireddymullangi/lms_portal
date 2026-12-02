package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Branch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BranchRepository extends JpaRepository<Branch, Long> {
    List<Branch> findByOrganizationIdAndDeletedFalse(Long organizationId);
}
