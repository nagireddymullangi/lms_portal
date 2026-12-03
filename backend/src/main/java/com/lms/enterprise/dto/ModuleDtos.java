package com.lms.enterprise.dto;

import com.lms.enterprise.entity.enums.LmsEnums.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class ModuleDtos {
    private ModuleDtos() {}

    @Data
    public static class OrganizationRequest {
        @NotBlank private String tenantCode;
        @NotBlank private String name;
        private OrgType orgType = OrgType.ENTERPRISE;
        private BusinessVertical businessVertical = BusinessVertical.IT_COMPANIES;
        private String learnerLabel;
        private SubscriptionPlan subscriptionPlan = SubscriptionPlan.ENTERPRISE;
        @NotBlank @Email private String contactEmail;
        private String contactPhone;
        private Integer maxUsers = 1000;
    }

    @Data
    public static class LiveSessionRequest {
        @NotNull private Long courseId;
        private Long batchId;
        @NotBlank private String title;
        private String description;
        private SessionPlatform platform = SessionPlatform.ZOOM;
        @NotBlank private String meetingLink;
        @NotNull private LocalDateTime startDate;
        @NotNull private LocalDateTime endDate;
    }

    @Data
    @Builder
    public static class CertificateResponse {
        private Long id;
        private String certificateNumber;
        private String learnerName;
        private String courseName;
        private String organizationName;
        private LocalDate issueDate;
        private LocalDate expiryDate;
        private String verificationUrl;
        private String qrCodeBase64;
        private CertificateStatus status;
    }

    @Data
    @Builder
    public static class SkillGapItem {
        private String skillName;
        private String category;
        private int currentLevel;
        private int requiredLevel;
        private int gapScore;
    }

    @Data
    @Builder
    public static class SkillGapResponse {
        private Long userId;
        private List<SkillGapItem> skills;
        private List<CourseDtos.CourseResponse> recommendedCourses;
        private List<String> recommendedCertifications;
        private String aiSummary;
    }

    @Data
    public static class AiChatRequest {
        @NotBlank private String message;
        private Long courseId;
    }

    @Data
    @Builder
    public static class AiChatResponse {
        private String reply;
        private String modelUsed;
        private List<String> suggestedActions;
    }

    @Data
    public static class StudyPlanRequest {
        private String targetRole;
        private Integer weeks = 4;
        private Integer hoursPerWeek = 6;
    }

    @Data
    @Builder
    public static class StudyWeek {
        private int weekNumber;
        private String focusArea;
        private List<String> tasks;
        private int estimatedHours;
    }

    @Data
    @Builder
    public static class StudyPlanResponse {
        private String targetRole;
        private int totalWeeks;
        private String summary;
        private List<StudyWeek> schedule;
    }

    @Data
    public static class PracticeQuizRequest {
        @NotBlank private String topic;
        private Integer questionCount = 3;
    }

    @Data
    @Builder
    public static class PracticeQuestion {
        private String question;
        private List<String> options;
        private String correctAnswer;
        private String explanation;
    }

    @Data
    @Builder
    public static class PracticeQuizResponse {
        private String topic;
        private List<PracticeQuestion> questions;
    }

    @Data
    @Builder
    public static class DashboardAnalyticsResponse {
        private long totalCourses;
        private long activeLearners;
        private double averageCompletionPercentage;
        private long certificatesIssued;
        private double placementPercentage;
        private List<Map<String, Object>> monthlyEnrollments;
        private List<Map<String, Object>> departmentProgress;
    }

    @Data
    public static class PlacementRequest {
        @NotNull private Long candidateId;
        @NotNull private Long jobOpeningId;
        private PlacementStatus placementStatus = PlacementStatus.APPLIED;
        private String offeredCtc;
        private String remarks;
    }

    @Data
    @Builder
    public static class PlacementResponse {
        private Long id;
        private Long candidateId;
        private String candidateName;
        private String jobTitle;
        private String companyName;
        private PlacementStatus placementStatus;
        private String offeredCtc;
        private LocalDate offerDate;
        private LocalDate joiningDate;
    }

    @Data
    public static class CompanyRequest {
        @NotBlank private String name;
        private String industry;
        private String location;
        private String contactEmail;
        private String website;
    }

    @Data
    public static class JobOpeningRequest {
        @NotNull private Long companyId;
        @NotBlank private String title;
        private String description;
        private String requiredSkills;
        private String location;
        private String salaryPackage;
        private Integer positionsCount = 1;
    }

    @Data
    public static class InterviewRoundRequest {
        @NotNull private Integer roundNumber;
        @NotBlank private String roundName;
        @NotNull private LocalDateTime scheduledAt;
        private String interviewerName;
        private String feedback;
        private InterviewResult result = InterviewResult.PENDING;
    }

    @Data
    @Builder
    public static class InterviewRoundResponse {
        private Long id;
        private Integer roundNumber;
        private String roundName;
        private LocalDateTime scheduledAt;
        private String interviewerName;
        private String feedback;
        private InterviewResult result;
    }
}
