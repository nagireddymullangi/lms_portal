package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.ModuleDtos.PlacementRequest;
import com.lms.enterprise.dto.ModuleDtos.PlacementResponse;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.*;
import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.*;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.service.PlacementService;
import com.lms.enterprise.util.Auditable;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class PlacementServiceImpl implements PlacementService {

    private final CompanyRepository companyRepository;
    private final JobOpeningRepository jobOpeningRepository;
    private final CandidatePlacementRepository placementRepository;
    private final UserRepository userRepository;
    private final LmsMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<Company> listCompanies(Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return PagedResponse.from(companyRepository.findByOrganizationIdAndDeletedFalse(orgId, pageable));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<JobOpening> listJobOpenings(Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return PagedResponse.from(jobOpeningRepository.findByOrganizationIdAndDeletedFalse(orgId, pageable));
    }

    @Override
    @Transactional
    @Auditable(action = "CREATE_PLACEMENT", module = "PLACEMENT")
    public PlacementResponse createPlacement(PlacementRequest request) {
        User candidate = userRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));
        JobOpening job = jobOpeningRepository.findById(request.getJobOpeningId())
                .orElseThrow(() -> new ResourceNotFoundException("Job opening not found"));

        CandidatePlacement placement = placementRepository.save(CandidatePlacement.builder()
                .organization(job.getOrganization())
                .candidate(candidate)
                .jobOpening(job)
                .placementStatus(request.getPlacementStatus())
                .offeredCtc(request.getOfferedCtc())
                .remarks(request.getRemarks())
                .build());

        return mapper.toPlacementResponse(placement);
    }

    @Override
    @Transactional
    @Auditable(action = "APPLY_JOB", module = "PLACEMENT")
    public PlacementResponse applyForJob(Long learnerId, Long jobOpeningId) {
        PlacementRequest req = new PlacementRequest();
        req.setCandidateId(learnerId);
        req.setJobOpeningId(jobOpeningId);
        req.setPlacementStatus(PlacementStatus.APPLIED);
        return createPlacement(req);
    }

    @Override
    @Transactional
    @Auditable(action = "UPDATE_PLACEMENT_STATUS", module = "PLACEMENT")
    public PlacementResponse updatePlacementStatus(Long placementId, PlacementStatus status, String offeredCtc) {
        CandidatePlacement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found"));
        placement.setPlacementStatus(status);
        if (offeredCtc != null) {
            placement.setOfferedCtc(offeredCtc);
        }
        if (status == PlacementStatus.OFFERED) {
            placement.setOfferDate(LocalDate.now());
        } else if (status == PlacementStatus.JOINED) {
            placement.setJoiningDate(LocalDate.now());
        }
        return mapper.toPlacementResponse(placementRepository.save(placement));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<PlacementResponse> listPlacements(Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return PagedResponse.from(placementRepository.findByOrganizationId(orgId, pageable)
                .map(mapper::toPlacementResponse));
    }
}
