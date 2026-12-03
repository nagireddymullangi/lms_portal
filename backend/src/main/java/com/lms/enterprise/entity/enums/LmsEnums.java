package com.lms.enterprise.entity.enums;

public final class LmsEnums {
    private LmsEnums() {}

    public enum RoleName { SUPER_ADMIN, ORG_ADMIN, TRAINER, LEARNER, HR_MANAGER }
    public enum OrgType { ENTERPRISE, COLLEGE, INSTITUTE, HR_ORG }
    public enum BusinessVertical {
        IT_COMPANIES("Employee"),
        COLLEGES_UNIVERSITIES("Student"),
        TRAINING_INSTITUTES("Student / Trainee"),
        CORPORATE_HR("Employee"),
        RECRUITMENT_AGENCIES("Candidate");

        private final String defaultLearnerLabel;

        BusinessVertical(String defaultLearnerLabel) {
            this.defaultLearnerLabel = defaultLearnerLabel;
        }

        public String getDefaultLearnerLabel() {
            return defaultLearnerLabel;
        }
    }
    public enum SubscriptionPlan { FREE, STARTER, PRO, ENTERPRISE }
    public enum SubscriptionStatus { ACTIVE, TRIAL, SUSPENDED, EXPIRED }
    public enum RecordStatus { ACTIVE, INACTIVE }
    public enum UserStatus { ACTIVE, INACTIVE, SUSPENDED, PENDING }
    public enum Gender { MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY }
    public enum CourseLevel { BEGINNER, INTERMEDIATE, ADVANCED, EXPERT }
    public enum CourseStatus { DRAFT, PUBLISHED, ARCHIVED }
    public enum BatchStatus { UPCOMING, ONGOING, COMPLETED, CANCELLED }
    public enum EnrollmentStatus { ENROLLED, IN_PROGRESS, COMPLETED, DROPPED }
    public enum ContentType { VIDEO, PDF, PPT, DOCUMENT, URL, SCORM }
    public enum StorageProvider { LOCAL, AWS_S3, AZURE_BLOB, EXTERNAL_URL }
    public enum ApprovalStatus { PENDING, APPROVED, REJECTED }
    public enum SessionPlatform { ZOOM, MS_TEAMS, CUSTOM }
    public enum SessionStatus { SCHEDULED, LIVE, COMPLETED, CANCELLED }
    public enum AssessmentType { OBJECTIVE, SUBJECTIVE, CODING, ASSIGNMENT }
    public enum QuestionType { MCQ, TRUE_FALSE, FILL_BLANK, DESCRIPTIVE, CODING }
    public enum AssessmentStatus { DRAFT, PUBLISHED, CLOSED }
    public enum EvaluationStatus { AUTO_GRADED, PENDING_EVALUATION, EVALUATED }
    public enum CertificateStatus { ACTIVE, EXPIRED, REVOKED }
    public enum JobStatus { OPEN, CLOSED, ON_HOLD }
    public enum PlacementStatus { APPLIED, SHORTLISTED, INTERVIEWING, OFFERED, ACCEPTED, REJECTED, JOINED }
    public enum InterviewResult { PENDING, PASSED, FAILED }
    public enum NotificationChannel { IN_APP, EMAIL, SMS, PUSH }
    public enum NotificationEventType { ENROLLMENT, COURSE_COMPLETION, ASSESSMENT_DUE, CERTIFICATE_ISSUED, SYSTEM }
}
