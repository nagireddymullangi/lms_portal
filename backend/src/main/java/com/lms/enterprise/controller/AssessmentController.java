package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.AssessmentDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.security.UserPrincipal;
import com.lms.enterprise.service.AssessmentService;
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
@RequestMapping("/api/v1/assessments")
@RequiredArgsConstructor
@Tag(name = "Assessments & Evaluation", description = "Objective, subjective, coding tests and grading")
public class AssessmentController {

    private final AssessmentService assessmentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Create assessment with questions and answers")
    public ResponseEntity<ApiResponse<AssessmentResponse>> create(@Valid @RequestBody AssessmentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.createAssessment(request), "Assessment created"));
    }

    @GetMapping
    @Operation(summary = "List assessments")
    public ResponseEntity<ApiResponse<PagedResponse<AssessmentResponse>>> list(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.listAssessments(pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get assessment details and questions for taking a quiz")
    public ResponseEntity<ApiResponse<AssessmentDetailResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getAssessmentDetail(id)));
    }

    @GetMapping("/pending-evaluations")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "List submissions pending manual evaluation")
    public ResponseEntity<ApiResponse<java.util.List<SubmissionResponse>>> pendingEvaluations() {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getPendingEvaluations()));
    }

    @PostMapping("/submit")
    @Operation(summary = "Submit assessment answers for auto/manual evaluation")
    public ResponseEntity<ApiResponse<SubmissionResponse>> submit(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SubmissionRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                assessmentService.submitAssessment(principal.getId(), request),
                "Assessment submitted"));
    }

    @PostMapping("/submissions/{submissionId}/evaluate")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Manually evaluate subjective/coding submission")
    public ResponseEntity<ApiResponse<SubmissionResponse>> evaluate(
            @PathVariable Long submissionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SubmissionEvaluateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                assessmentService.evaluateSubmission(submissionId, principal.getId(), request),
                "Submission evaluated"));
    }

    @GetMapping("/my-submissions")
    @Operation(summary = "Get learner's assessment submissions")
    public ResponseEntity<ApiResponse<PagedResponse<SubmissionResponse>>> mySubmissions(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(assessmentService.getSubmissionsByLearner(principal.getId(), pageable)));
    }
}
