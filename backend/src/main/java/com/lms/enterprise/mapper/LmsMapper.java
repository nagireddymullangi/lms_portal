package com.lms.enterprise.mapper;

import com.lms.enterprise.dto.AssessmentDtos.*;
import com.lms.enterprise.dto.CourseDtos.*;
import com.lms.enterprise.dto.ModuleDtos.*;
import com.lms.enterprise.dto.UserDtos.*;
import com.lms.enterprise.entity.*;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class LmsMapper {

    public UserResponse toUserResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .organizationId(u.getOrganization().getId())
                .organizationName(u.getOrganization().getName())
                .branchId(u.getBranch() != null ? u.getBranch().getId() : null)
                .employeeCode(u.getEmployeeCode())
                .studentCode(u.getStudentCode())
                .firstName(u.getFirstName())
                .lastName(u.getLastName())
                .email(u.getEmail())
                .mobile(u.getMobile())
                .dob(u.getDob())
                .gender(u.getGender())
                .department(u.getDepartment())
                .designation(u.getDesignation())
                .joiningDate(u.getJoiningDate())
                .status(u.getStatus())
                .profilePhoto(u.getProfilePhoto())
                .roles(u.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                .build();
    }

    public CourseResponse toCourseResponse(Course c) {
        return CourseResponse.builder()
                .id(c.getId())
                .organizationId(c.getOrganization().getId())
                .courseCode(c.getCourseCode())
                .courseName(c.getCourseName())
                .description(c.getDescription())
                .durationHours(c.getDurationHours())
                .level(c.getLevel())
                .language(c.getLanguage())
                .tags(c.getTags())
                .price(c.getPrice())
                .thumbnail(c.getThumbnail())
                .status(c.getStatus())
                .passPercentage(c.getPassPercentage())
                .categoryName(c.getCategory() != null ? c.getCategory().getName() : null)
                .trainerName(c.getTrainer() != null ? c.getTrainer().getFirstName() + " " + c.getTrainer().getLastName() : null)
                .build();
    }

    public EnrollmentResponse toEnrollmentResponse(CourseEnrollment e) {
        return EnrollmentResponse.builder()
                .id(e.getId())
                .courseId(e.getCourse().getId())
                .courseCode(e.getCourse().getCourseCode())
                .courseName(e.getCourse().getCourseName())
                .learnerId(e.getLearner().getId())
                .learnerName(e.getLearner().getFirstName() + " " + e.getLearner().getLastName())
                .status(e.getStatus())
                .completionPercentage(e.getCompletionPercentage())
                .enrolledAt(e.getEnrolledAt())
                .completedAt(e.getCompletedAt())
                .build();
    }

    public ContentResponse toContentResponse(CourseContent c) {
        return ContentResponse.builder()
                .id(c.getId())
                .courseId(c.getCourse().getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .contentType(c.getContentType())
                .storageProvider(c.getStorageProvider())
                .fileUrl(c.getFileUrl())
                .fileSizeBytes(c.getFileSizeBytes())
                .durationMinutes(c.getDurationMinutes())
                .version(c.getVersion())
                .approvalStatus(c.getApprovalStatus())
                .tags(c.getTags())
                .build();
    }

    public AssessmentResponse toAssessmentResponse(Assessment a) {
        return AssessmentResponse.builder()
                .id(a.getId())
                .courseId(a.getCourse().getId())
                .courseName(a.getCourse().getCourseName())
                .title(a.getTitle())
                .description(a.getDescription())
                .assessmentType(a.getAssessmentType())
                .durationMinutes(a.getDurationMinutes())
                .totalMarks(a.getTotalMarks())
                .passingMarks(a.getPassingMarks())
                .randomizeQuestions(a.isRandomizeQuestions())
                .negativeMarking(a.isNegativeMarking())
                .status(a.getStatus())
                .dueDate(a.getDueDate())
                .questionCount(a.getQuestions() != null ? a.getQuestions().size() : 0)
                .build();
    }

    public SubmissionResponse toSubmissionResponse(Submission s) {
        return SubmissionResponse.builder()
                .id(s.getId())
                .assessmentId(s.getAssessment().getId())
                .assessmentTitle(s.getAssessment().getTitle())
                .learnerId(s.getLearner().getId())
                .learnerName(s.getLearner().getFirstName() + " " + s.getLearner().getLastName())
                .obtainedMarks(s.getObtainedMarks())
                .percentage(s.getPercentage())
                .evaluationStatus(s.getEvaluationStatus())
                .passed(s.isPassed())
                .feedback(s.getFeedback())
                .submittedAt(s.getSubmittedAt())
                .build();
    }

    public CertificateResponse toCertificateResponse(Certificate c) {
        return CertificateResponse.builder()
                .id(c.getId())
                .certificateNumber(c.getCertificateNumber())
                .learnerName(c.getLearner().getFirstName() + " " + c.getLearner().getLastName())
                .courseName(c.getCourse().getCourseName())
                .organizationName(c.getOrganization().getName())
                .issueDate(c.getIssueDate())
                .expiryDate(c.getExpiryDate())
                .verificationUrl(c.getVerificationUrl())
                .qrCodeBase64(c.getQrCodeBase64())
                .status(c.getStatus())
                .build();
    }

    public PlacementResponse toPlacementResponse(CandidatePlacement p) {
        return PlacementResponse.builder()
                .id(p.getId())
                .candidateId(p.getCandidate().getId())
                .candidateName(p.getCandidate().getFirstName() + " " + p.getCandidate().getLastName())
                .jobTitle(p.getJobOpening().getTitle())
                .companyName(p.getJobOpening().getCompany().getName())
                .placementStatus(p.getPlacementStatus())
                .offeredCtc(p.getOfferedCtc())
                .offerDate(p.getOfferDate())
                .joiningDate(p.getJoiningDate())
                .build();
    }
}
