package com.lms.enterprise.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.enterprise.dto.AssessmentDtos.*;
import com.lms.enterprise.entity.*;
import com.lms.enterprise.entity.enums.LmsEnums.EvaluationStatus;
import com.lms.enterprise.entity.enums.LmsEnums.QuestionType;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.AssessmentRepository;
import com.lms.enterprise.repository.CourseRepository;
import com.lms.enterprise.repository.SubmissionRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.service.impl.AssessmentServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AssessmentServiceImplTest {

    @Mock private AssessmentRepository assessmentRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private UserRepository userRepository;
    @Mock private SubmissionRepository submissionRepository;
    @Spy private LmsMapper mapper = new LmsMapper();
    @Spy private ObjectMapper objectMapper = new ObjectMapper();

    @InjectMocks
    private AssessmentServiceImpl assessmentService;

    @Test
    void submitAssessment_ShouldAutoGradeWithNegativeMarking() {
        Organization org = Organization.builder().tenantCode("ACME").name("Acme").contactEmail("a@a.com").build();
        org.setId(1L);

        Question q1 = Question.builder().id(101L).questionType(QuestionType.MCQ).questionText("Q1")
                .marks(new BigDecimal("10.00"))
                .answers(List.of(Answer.builder().answerText("A").correct(true).build()))
                .build();
        Question q2 = Question.builder().id(102L).questionType(QuestionType.MCQ).questionText("Q2")
                .marks(new BigDecimal("10.00"))
                .answers(List.of(Answer.builder().answerText("B").correct(true).build()))
                .build();

        Assessment assessment = Assessment.builder()
                .organization(org)
                .title("Java Quiz")
                .totalMarks(new BigDecimal("20.00"))
                .passingMarks(new BigDecimal("8.00"))
                .negativeMarking(true)
                .negativeMarksPerQuestion(new BigDecimal("2.00"))
                .questions(List.of(q1, q2))
                .build();
        assessment.setId(5L);

        User learner = User.builder().organization(org).firstName("Alex").lastName("R").email("alex@lms.com").passwordHash("x").build();
        learner.setId(4L);

        when(assessmentRepository.findById(5L)).thenReturn(Optional.of(assessment));
        when(userRepository.findById(4L)).thenReturn(Optional.of(learner));
        when(submissionRepository.save(any(Submission.class))).thenAnswer(inv -> {
            Submission s = inv.getArgument(0);
            s.setId(1L);
            return s;
        });

        SubmissionRequest req = new SubmissionRequest();
        req.setAssessmentId(5L);
        req.setAnswers(Map.of(101L, "A", 102L, "WRONG"));

        SubmissionResponse res = assessmentService.submitAssessment(4L, req);

        assertEquals(new BigDecimal("8.00"), res.getObtainedMarks());
        assertEquals(EvaluationStatus.AUTO_GRADED, res.getEvaluationStatus());
        assertTrue(res.isPassed());
    }
}
