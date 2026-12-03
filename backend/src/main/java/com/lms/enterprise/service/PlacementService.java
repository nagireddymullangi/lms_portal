package com.lms.enterprise.service;

import com.lms.enterprise.dto.ModuleDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Company;
import com.lms.enterprise.entity.JobOpening;
import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PlacementService {
    PagedResponse<Company> listCompanies(Pageable pageable);
    Company createCompany(CompanyRequest request);
    PagedResponse<JobOpening> listJobOpenings(Pageable pageable);
    JobOpening createJobOpening(JobOpeningRequest request);
    PlacementResponse createPlacement(PlacementRequest request);
    PlacementResponse applyForJob(Long learnerId, Long jobOpeningId);
    PlacementResponse updatePlacementStatus(Long placementId, PlacementStatus status, String offeredCtc);
    PagedResponse<PlacementResponse> listPlacements(Pageable pageable);
    InterviewRoundResponse addInterviewRound(Long placementId, InterviewRoundRequest request);
    List<InterviewRoundResponse> getInterviewRounds(Long placementId);
}
