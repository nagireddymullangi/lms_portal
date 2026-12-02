package com.lms.enterprise.service;

import com.lms.enterprise.dto.ModuleDtos.PlacementRequest;
import com.lms.enterprise.dto.ModuleDtos.PlacementResponse;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Company;
import com.lms.enterprise.entity.JobOpening;
import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import org.springframework.data.domain.Pageable;

public interface PlacementService {
    PagedResponse<Company> listCompanies(Pageable pageable);
    PagedResponse<JobOpening> listJobOpenings(Pageable pageable);
    PlacementResponse createPlacement(PlacementRequest request);
    PlacementResponse applyForJob(Long learnerId, Long jobOpeningId);
    PlacementResponse updatePlacementStatus(Long placementId, PlacementStatus status, String offeredCtc);
    PagedResponse<PlacementResponse> listPlacements(Pageable pageable);
}
