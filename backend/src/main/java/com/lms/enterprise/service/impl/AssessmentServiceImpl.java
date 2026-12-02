package com.lms.enterprise.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.enterprise.dto.AssessmentDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.*;
import com.lms.enterprise.entity.enums.LmsEnums.EvaluationStatus;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationChannel;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationEventType;
import com.lms.enterprise.entity.enums.LmsEnums.QuestionType;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.AssessmentRepository;
import com.lms.enterprise.repository.CourseRepository;
import com.lms.enterprise.repository.SubmissionRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.service.AssessmentService;
import com.lms.enterprise.service.NotificationService;
import com.lms.enterprise.util.Auditable;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AssessmentServiceImpl implements AssessmentService {

    private final AssessmentRepository assessmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final NotificationService notificationService;
    private final LmsMapper mapper;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    @Auditable(action = "CREATE_ASSESSMENT", module = "ASSESSMENT")
    public AssessmentResponse createAssessment(AssessmentRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + request.getCourseId()));

        Assessment assessment = Assessment.builder()
                .organization(course.getOrganization())
                .course(course)
                .title(request.getTitle())
                .description(request.getDescription())
                .assessmentType(request.getAssessmentType())
                .durationMinutes(request.getDurationMinutes())
                .totalMarks(request.getTotalMarks())
                .passingMarks(request.getPassingMarks())
                .randomizeQuestions(request.isRandomizeQuestions())
                .negativeMarking(request.isNegativeMarking())
                .negativeMarksPerQuestion(request.getNegativeMarksPerQuestion())
                .dueDate(request.getDueDate())
                .build();

        if (request.getQuestions() != null) {
            int order = 1;
            for (QuestionRequest qr : request.getQuestions()) {
                Question question = Question.builder()
                        .assessment(assessment)
                        .questionType(qr.getQuestionType())
                        .questionText(qr.getQuestionText())
                        .marks(qr.getMarks())
                        .expectedAnswer(qr.getExpectedAnswer())
                        .codeTemplate(qr.getCodeTemplate())
                        .sequenceOrder(order++)
                        .build();

                if (qr.getAnswers() != null) {
                    for (AnswerRequest ar : qr.getAnswers()) {
                        question.getAnswers().add(Answer.builder()
                                .question(question)
                                .answerText(ar.getAnswerText())
                                .correct(ar.isCorrect())
                                .build());
                    }
                }
                assessment.getQuestions().add(question);
            }
        }

        return mapper.toAssessmentResponse(assessmentRepository.save(assessment));
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<AssessmentResponse> listAssessments(Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return PagedResponse.from(assessmentRepository.findByOrganizationIdAndDeletedFalse(orgId, pageable)
                .map(mapper::toAssessmentResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public AssessmentDetailResponse getAssessmentDetail(Long id) {
        Assessment a = assessmentRepository.findById(id)
                .filter(item -> !item.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Assessment not found: " + id));
        List<QuestionView> views = new ArrayList<>(a.getQuestions().stream()
                .map(q -> QuestionView.builder()
                        .id(q.getId())
                        .questionType(q.getQuestionType())
                        .questionText(q.getQuestionText())
                        .marks(q.getMarks())
                        .codeTemplate(q.getCodeTemplate())
                        .options(q.getAnswers().stream().map(Answer::getAnswerText).toList())
                        .build())
                .toList());
        if (a.isRandomizeQuestions()) {
            Collections.shuffle(views);
        }
        return AssessmentDetailResponse.builder()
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
                .questions(views)
                .build();
    }

    @Override
    @Transactional
    @Auditable(action = "SUBMIT_ASSESSMENT", module = "ASSESSMENT")
    public SubmissionResponse submitAssessment(Long learnerId, SubmissionRequest request) {
        Assessment assessment = assessmentRepository.findById(request.getAssessmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Assessment not found"));
        User learner = userRepository.findById(learnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found"));

        Map<Long, String> submitted = request.getAnswers() != null ? request.getAnswers() : Map.of();
        BigDecimal score = BigDecimal.ZERO;
        boolean hasSubjective = false;

        for (Question q : assessment.getQuestions()) {
            if (q.getQuestionType() == QuestionType.DESCRIPTIVE || q.getQuestionType() == QuestionType.CODING) {
                hasSubjective = true;
                continue;
            }
            String learnerAnswer = submitted.get(q.getId());
            if (learnerAnswer == null || learnerAnswer.isBlank()) {
                continue;
            }

            boolean isCorrect = false;
            if (q.getQuestionType() == QuestionType.FILL_BLANK && q.getExpectedAnswer() != null) {
                isCorrect = q.getExpectedAnswer().trim().equalsIgnoreCase(learnerAnswer.trim());
            } else {
                isCorrect = q.getAnswers().stream()
                        .anyMatch(a -> a.isCorrect() && a.getAnswerText().trim().equalsIgnoreCase(learnerAnswer.trim()));
            }

            if (isCorrect) {
                score = score.add(q.getMarks());
            } else if (assessment.isNegativeMarking()) {
                score = score.subtract(assessment.getNegativeMarksPerQuestion());
            }
        }

        if (score.compareTo(BigDecimal.ZERO) < 0) {
            score = BigDecimal.ZERO;
        }

        BigDecimal percentage = assessment.getTotalMarks().compareTo(BigDecimal.ZERO) > 0
                ? score.multiply(new BigDecimal("100")).divide(assessment.getTotalMarks(), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        String json;
        try {
            json = objectMapper.writeValueAsString(submitted);
        } catch (JsonProcessingException e) {
            json = "{}";
        }

        Submission submission = Submission.builder()
                .organization(assessment.getOrganization())
                .assessment(assessment)
                .learner(learner)
                .submittedAnswersJson(json)
                .obtainedMarks(score)
                .percentage(percentage)
                .evaluationStatus(hasSubjective ? EvaluationStatus.PENDING_EVALUATION : EvaluationStatus.AUTO_GRADED)
                .passed(!hasSubjective && score.compareTo(assessment.getPassingMarks()) >= 0)
                .submittedAt(LocalDateTime.now())
                .build();

        return mapper.toSubmissionResponse(submissionRepository.save(submission));
    }

    @Override
    @Transactional
    @Auditable(action = "EVALUATE_SUBMISSION", module = "ASSESSMENT")
    public SubmissionResponse evaluateSubmission(Long submissionId, Long evaluatorId, SubmissionEvaluateRequest request) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found"));
        User evaluator = userRepository.findById(evaluatorId)
                .orElseThrow(() -> new ResourceNotFoundException("Evaluator not found"));

        Assessment assessment = submission.getAssessment();
        BigDecimal percentage = assessment.getTotalMarks().compareTo(BigDecimal.ZERO) > 0
                ? request.getObtainedMarks().multiply(new BigDecimal("100")).divide(assessment.getTotalMarks(), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        submission.setObtainedMarks(request.getObtainedMarks());
        submission.setPercentage(percentage);
        submission.setFeedback(request.getFeedback());
        submission.setEvaluator(evaluator);
        submission.setEvaluationStatus(EvaluationStatus.EVALUATED);
        submission.setPassed(request.getObtainedMarks().compareTo(assessment.getPassingMarks()) >= 0);
        submission.setEvaluatedAt(LocalDateTime.now());

        Submission saved = submissionRepository.save(submission);
        notificationService.sendNotification(
                submission.getLearner().getId(),
                "Assessment Evaluated: " + assessment.getTitle(),
                "You scored " + saved.getObtainedMarks() + " (" + saved.getPercentage() + "%). Status: "
                        + (saved.isPassed() ? "PASSED" : "NEEDS REVIEW"),
                NotificationChannel.IN_APP,
                NotificationEventType.SYSTEM);

        return mapper.toSubmissionResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<SubmissionResponse> getSubmissionsByLearner(Long learnerId, Pageable pageable) {
        return PagedResponse.from(submissionRepository.findByLearnerId(learnerId, pageable)
                .map(mapper::toSubmissionResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubmissionResponse> getPendingEvaluations() {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return submissionRepository.findByOrganizationIdAndEvaluationStatus(orgId, EvaluationStatus.PENDING_EVALUATION)
                .stream()
                .map(mapper::toSubmissionResponse)
                .toList();
    }
}
