package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.ModuleDtos.*;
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
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlacementServiceImpl implements PlacementService {

    private final CompanyRepository companyRepository;
    private final JobOpeningRepository jobOpeningRepository;
    private final CandidatePlacementRepository placementRepository;
    private final InterviewRoundRepository interviewRoundRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final LmsMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<Company> listCompanies(Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return PagedResponse.from(companyRepository.findByOrganizationIdAndDeletedFalse(orgId, pageable));
    }

    @Override
    @Transactional
    @Auditable(action = "CREATE_COMPANY", module = "PLACEMENT")
    public Company createCompany(CompanyRequest request) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        return companyRepository.save(Company.builder()
                .organization(org)
                .name(request.getName())
                .industry(request.getIndustry())
                .location(request.getLocation())
                .contactEmail(request.getContactEmail())
                .website(request.getWebsite())
                .build());
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<JobOpening> listJobOpenings(Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return PagedResponse.from(jobOpeningRepository.findByOrganizationIdAndDeletedFalse(orgId, pageable));
    }

    @Override
    @Transactional
    @Auditable(action = "CREATE_JOB_OPENING", module = "PLACEMENT")
    public JobOpening createJobOpening(JobOpeningRequest request) {
        Company company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        return jobOpeningRepository.save(JobOpening.builder()
                .organization(company.getOrganization())
                .company(company)
                .title(request.getTitle())
                .description(request.getDescription())
                .requiredSkills(request.getRequiredSkills())
                .location(request.getLocation())
                .salaryPackage(request.getSalaryPackage())
                .positionsCount(request.getPositionsCount())
                .build());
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

    @Override
    @Transactional
    @Auditable(action = "ADD_INTERVIEW_ROUND", module = "PLACEMENT")
    public InterviewRoundResponse addInterviewRound(Long placementId, InterviewRoundRequest request) {
        CandidatePlacement placement = placementRepository.findById(placementId)
                .orElseThrow(() -> new ResourceNotFoundException("Placement not found"));
        InterviewRound round = interviewRoundRepository.save(InterviewRound.builder()
                .placement(placement)
                .roundNumber(request.getRoundNumber())
                .roundName(request.getRoundName())
                .scheduledAt(request.getScheduledAt())
                .interviewerName(request.getInterviewerName())
                .feedback(request.getFeedback())
                .result(request.getResult())
                .build());
        return InterviewRoundResponse.builder()
                .id(round.getId())
                .roundNumber(round.getRoundNumber())
                .roundName(round.getRoundName())
                .scheduledAt(round.getScheduledAt())
                .interviewerName(round.getInterviewerName())
                .feedback(round.getFeedback())
                .result(round.getResult())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewRoundResponse> getInterviewRounds(Long placementId) {
        return interviewRoundRepository.findByPlacementIdOrderByRoundNumberAsc(placementId).stream()
                .map(r -> InterviewRoundResponse.builder()
                        .id(r.getId())
                        .roundNumber(r.getRoundNumber())
                        .roundName(r.getRoundName())
                        .scheduledAt(r.getScheduledAt())
                        .interviewerName(r.getInterviewerName())
                        .feedback(r.getFeedback())
                        .result(r.getResult())
                        .build())
                .toList();
    }
}
