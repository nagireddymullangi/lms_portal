package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Page<Company> findByOrganizationIdAndDeletedFalse(Long orgId, Pageable pageable);
}
