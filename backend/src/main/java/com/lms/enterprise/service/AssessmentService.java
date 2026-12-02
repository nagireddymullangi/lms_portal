package com.lms.enterprise.service;

import com.lms.enterprise.dto.AssessmentDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AssessmentService {
    AssessmentResponse createAssessment(AssessmentRequest request);
    PagedResponse<AssessmentResponse> listAssessments(Pageable pageable);
    AssessmentDetailResponse getAssessmentDetail(Long id);
    SubmissionResponse submitAssessment(Long learnerId, SubmissionRequest request);
    SubmissionResponse evaluateSubmission(Long submissionId, Long evaluatorId, SubmissionEvaluateRequest request);
    PagedResponse<SubmissionResponse> getSubmissionsByLearner(Long learnerId, Pageable pageable);
    List<SubmissionResponse> getPendingEvaluations();
}
