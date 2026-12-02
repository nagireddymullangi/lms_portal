package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Organization;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    Optional<Organization> findByTenantCode(String tenantCode);
    boolean existsByTenantCode(String tenantCode);
    Page<Organization> findByDeletedFalse(Pageable pageable);
}
