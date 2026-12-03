package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Company;
import com.lms.enterprise.entity.JobOpening;
import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import com.lms.enterprise.security.UserPrincipal;
import com.lms.enterprise.service.PlacementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/placements")
@RequiredArgsConstructor
@Tag(name = "Placement Tracking", description = "Employer database, job openings, interviews, and offers")
public class PlacementController {

    private final PlacementService placementService;

    @GetMapping("/companies")
    @Operation(summary = "List partner companies")
    public ResponseEntity<ApiResponse<PagedResponse<Company>>> companies(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.listCompanies(pageable)));
    }

    @PostMapping("/companies")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Create a partner company")
    public ResponseEntity<ApiResponse<Company>> createCompany(@Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.createCompany(request), "Company created"));
    }

    @GetMapping("/jobs")
    @Operation(summary = "List open job requisitions")
    public ResponseEntity<ApiResponse<PagedResponse<JobOpening>>> jobs(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.listJobOpenings(pageable)));
    }

    @PostMapping("/jobs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Post a new job opening")
    public ResponseEntity<ApiResponse<JobOpening>> createJob(@Valid @RequestBody JobOpeningRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.createJobOpening(request), "Job opening posted"));
    }

    @GetMapping
    @Operation(summary = "List candidate placements")
    public ResponseEntity<ApiResponse<PagedResponse<PlacementResponse>>> list(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.listPlacements(pageable)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Create a candidate placement record")
    public ResponseEntity<ApiResponse<PlacementResponse>> create(@Valid @RequestBody PlacementRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.createPlacement(request), "Placement created"));
    }

    @PostMapping("/apply/{jobOpeningId}")
    @Operation(summary = "Apply for an open job requisition as current learner")
    public ResponseEntity<ApiResponse<PlacementResponse>> apply(
            @PathVariable Long jobOpeningId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                placementService.applyForJob(principal.getId(), jobOpeningId),
                "Application submitted"));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Update placement / offer status")
    public ResponseEntity<ApiResponse<PlacementResponse>> updateStatus(
            @PathVariable Long id,
            @RequestParam PlacementStatus status,
            @RequestParam(required = false) String offeredCtc) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.updatePlacementStatus(id, status, offeredCtc), "Placement updated"));
    }

    @GetMapping("/{id}/interviews")
    @Operation(summary = "List interview rounds for a placement")
    public ResponseEntity<ApiResponse<java.util.List<InterviewRoundResponse>>> interviews(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.getInterviewRounds(id)));
    }

    @PostMapping("/{id}/interviews")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'HR_MANAGER')")
    @Operation(summary = "Schedule an interview round for a candidate placement")
    public ResponseEntity<ApiResponse<InterviewRoundResponse>> addInterview(
            @PathVariable Long id,
            @Valid @RequestBody InterviewRoundRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(placementService.addInterviewRound(id, request), "Interview scheduled"));
    }
}
