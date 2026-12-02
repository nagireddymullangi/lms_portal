package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Certificate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    Optional<Certificate> findByCertificateNumber(String certificateNumber);
    Optional<Certificate> findByLearnerIdAndCourseId(Long learnerId, Long courseId);
    Page<Certificate> findByLearnerId(Long learnerId, Pageable pageable);
    Page<Certificate> findByOrganizationId(Long orgId, Pageable pageable);
    long countByOrganizationId(Long orgId);
    List<Certificate> findByExpiryDateBetween(LocalDate start, LocalDate end);
}
