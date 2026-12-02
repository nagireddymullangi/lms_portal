package com.lms.enterprise.repository;

import com.lms.enterprise.entity.JobOpening;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobOpeningRepository extends JpaRepository<JobOpening, Long> {
    Page<JobOpening> findByOrganizationIdAndDeletedFalse(Long orgId, Pageable pageable);
}
