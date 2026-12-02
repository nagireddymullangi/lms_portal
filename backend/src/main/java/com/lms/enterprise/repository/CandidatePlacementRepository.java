package com.lms.enterprise.repository;

import com.lms.enterprise.entity.CandidatePlacement;
import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidatePlacementRepository extends JpaRepository<CandidatePlacement, Long> {
    Page<CandidatePlacement> findByOrganizationId(Long orgId, Pageable pageable);
    Page<CandidatePlacement> findByCandidateId(Long candidateId, Pageable pageable);
    long countByOrganizationIdAndPlacementStatus(Long orgId, PlacementStatus status);
    long countByOrganizationId(Long orgId);
}
