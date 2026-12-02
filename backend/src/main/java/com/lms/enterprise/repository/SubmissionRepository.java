package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Submission;
import com.lms.enterprise.entity.enums.LmsEnums.EvaluationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Page<Submission> findByLearnerId(Long learnerId, Pageable pageable);
    Page<Submission> findByAssessmentId(Long assessmentId, Pageable pageable);
    List<Submission> findByOrganizationIdAndEvaluationStatus(Long orgId, EvaluationStatus status);
}
