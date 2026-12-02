package com.lms.enterprise.dto;

import com.lms.enterprise.entity.enums.LmsEnums.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class AssessmentDtos {
    private AssessmentDtos() {}

    @Data
    public static class AnswerRequest {
        @NotBlank private String answerText;
        private boolean correct;
    }

    @Data
    public static class QuestionRequest {
        @NotNull private QuestionType questionType;
        @NotBlank private String questionText;
        private BigDecimal marks = BigDecimal.ONE;
        private String expectedAnswer;
        private String codeTemplate;
        private List<AnswerRequest> answers;
    }

    @Data
    public static class AssessmentRequest {
        @NotNull private Long courseId;
        @NotBlank private String title;
        private String description;
        private AssessmentType assessmentType = AssessmentType.OBJECTIVE;
        private Integer durationMinutes = 60;
        private BigDecimal totalMarks = new BigDecimal("100.00");
        private BigDecimal passingMarks = new BigDecimal("40.00");
        private boolean randomizeQuestions = true;
        private boolean negativeMarking = false;
        private BigDecimal negativeMarksPerQuestion = BigDecimal.ZERO;
        private LocalDateTime dueDate;
        private List<QuestionRequest> questions;
    }

    @Data
    @Builder
    public static class AssessmentResponse {
        private Long id;
        private Long courseId;
        private String courseName;
        private String title;
        private String description;
        private AssessmentType assessmentType;
        private Integer durationMinutes;
        private BigDecimal totalMarks;
        private BigDecimal passingMarks;
        private boolean randomizeQuestions;
        private boolean negativeMarking;
        private AssessmentStatus status;
        private LocalDateTime dueDate;
        private int questionCount;
    }

    @Data
    @Builder
    public static class QuestionView {
        private Long id;
        private QuestionType questionType;
        private String questionText;
        private BigDecimal marks;
        private String codeTemplate;
        private List<String> options;
    }

    @Data
    @Builder
    public static class AssessmentDetailResponse {
        private Long id;
        private Long courseId;
        private String courseName;
        private String title;
        private String description;
        private AssessmentType assessmentType;
        private Integer durationMinutes;
        private BigDecimal totalMarks;
        private BigDecimal passingMarks;
        private boolean randomizeQuestions;
        private boolean negativeMarking;
        private List<QuestionView> questions;
    }

    @Data
    public static class SubmissionRequest {
        @NotNull private Long assessmentId;
        private Map<Long, String> answers;
    }

    @Data
    public static class SubmissionEvaluateRequest {
        @NotNull private BigDecimal obtainedMarks;
        private String feedback;
    }

    @Data
    @Builder
    public static class SubmissionResponse {
        private Long id;
        private Long assessmentId;
        private String assessmentTitle;
        private Long learnerId;
        private String learnerName;
        private BigDecimal obtainedMarks;
        private BigDecimal percentage;
        private EvaluationStatus evaluationStatus;
        private boolean passed;
        private String feedback;
        private LocalDateTime submittedAt;
    }
}
