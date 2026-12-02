package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.CourseDtos.CourseResponse;
import com.lms.enterprise.dto.ModuleDtos.*;
import com.lms.enterprise.entity.Course;
import com.lms.enterprise.entity.CourseEnrollment;
import com.lms.enterprise.entity.SkillMatrix;
import com.lms.enterprise.entity.enums.LmsEnums.CourseStatus;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.CourseEnrollmentRepository;
import com.lms.enterprise.repository.CourseRepository;
import com.lms.enterprise.repository.SkillMatrixRepository;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.service.AiAssistantService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiAssistantServiceImpl implements AiAssistantService {

    private final SkillMatrixRepository skillMatrixRepository;
    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final LmsMapper mapper;
    private final WebClient openAiWebClient;

    @Value("${lms.ai.api-key:}")
    private String openAiApiKey;

    @Value("${lms.ai.model:gpt-4o-mini}")
    private String openAiModel;

    @Override
    @Transactional(readOnly = true)
    public SkillGapResponse analyzeSkillGapsAndRecommend(Long userId) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        List<SkillMatrix> skills = skillMatrixRepository.findByUserId(userId);
        List<SkillGapItem> items = skills.stream()
                .map(s -> SkillGapItem.builder()
                        .skillName(s.getSkillName())
                        .category(s.getCategory())
                        .currentLevel(s.getCurrentLevel())
                        .requiredLevel(s.getRequiredLevel())
                        .gapScore(s.getGapScore())
                        .build())
                .toList();

        List<Course> published = courseRepository.findByOrganizationIdAndStatusAndDeletedFalse(orgId, CourseStatus.PUBLISHED);
        List<CourseResponse> recommended = published.stream()
                .limit(3)
                .map(mapper::toCourseResponse)
                .toList();

        List<String> certs = List.of(
                "Enterprise Spring Boot 3 Architect Certification",
                "Cloud-Native Kubernetes & Docker Practitioner",
                "Applied Generative AI Engineering"
        );

        long totalGap = items.stream().mapToInt(SkillGapItem::getGapScore).sum();
        String summary = String.format(
                "Analyzed %d tracked competencies with a total skill gap score of %d. Prioritize %d recommended courses to close high-impact gaps.",
                items.size(), totalGap, recommended.size());

        return SkillGapResponse.builder()
                .userId(userId)
                .skills(items)
                .recommendedCourses(recommended)
                .recommendedCertifications(certs)
                .aiSummary(summary)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public AiChatResponse chat(Long userId, AiChatRequest request) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        List<SkillMatrix> skills = skillMatrixRepository.findByUserId(userId);
        List<CourseEnrollment> enrollments = enrollmentRepository.findByLearnerId(userId, PageRequest.of(0, 10)).getContent();
        List<Course> catalog = courseRepository.findByOrganizationIdAndStatusAndDeletedFalse(orgId, CourseStatus.PUBLISHED);

        String learnerContext = buildLearnerContext(skills, enrollments, catalog);

        if (openAiApiKey != null && !openAiApiKey.isBlank()) {
            try {
                Map<String, Object> body = Map.of(
                        "model", openAiModel,
                        "messages", List.of(
                                Map.of("role", "system", "content",
                                        "You are an Enterprise LMS AI Learning Assistant. Use this learner context to give concise, personalized advice:\n" + learnerContext),
                                Map.of("role", "user", "content", request.getMessage())
                        ),
                        "temperature", 0.4
                );

                Map<String, Object> response = openAiWebClient.post()
                        .uri("/chat/completions")
                        .header("Authorization", "Bearer " + openAiApiKey)
                        .bodyValue(body)
                        .retrieve()
                        .bodyToMono(Map.class)
                        .block();

                if (response != null && response.get("choices") instanceof List<?> choices && !choices.isEmpty()) {
                    Map<String, Object> first = (Map<String, Object>) choices.get(0);
                    Map<String, Object> msg = (Map<String, Object>) first.get("message");
                    return AiChatResponse.builder()
                            .reply(String.valueOf(msg.get("content")))
                            .modelUsed(openAiModel)
                            .suggestedActions(List.of("Generate Study Plan", "Take Practice Quiz", "View Skill Gaps"))
                            .build();
                }
            } catch (Exception ex) {
                log.warn("OpenAI-compatible call failed, falling back to context-aware local engine: {}", ex.getMessage());
            }
        }

        String lower = request.getMessage().toLowerCase();
        String reply;
        if (lower.contains("cert")) {
            reply = "Complete all lessons in a course (100% progress) to automatically unlock your QR-verified PDF certificate! "
                    + (enrollments.isEmpty()
                    ? "Enroll in a published course from the Catalog to get started."
                    : "You are currently enrolled in " + enrollments.size() + " course(s).");
        } else if (lower.contains("skill") || lower.contains("gap") || lower.contains("recommend")) {
            String topGaps = skills.stream()
                    .filter(s -> s.getGapScore() > 0)
                    .sorted(Comparator.comparingInt(SkillMatrix::getGapScore).reversed())
                    .limit(3)
                    .map(s -> s.getSkillName() + " (gap " + s.getGapScore() + ")")
                    .collect(Collectors.joining(", "));
            String topCourses = catalog.stream().limit(3).map(Course::getCourseName).collect(Collectors.joining(", "));
            reply = (topGaps.isBlank()
                    ? "Your skill matrix looks balanced!"
                    : "Your highest-priority skill gaps are: " + topGaps + ".")
                    + (topCourses.isBlank() ? "" : " Recommended courses in your catalog: " + topCourses + ".");
        } else if (lower.contains("progress") || lower.contains("course") || lower.contains("enrolled")) {
            if (enrollments.isEmpty()) {
                reply = "You are not enrolled in any courses yet. Browse our " + catalog.size() + " published courses to start learning!";
            } else {
                String summary = enrollments.stream()
                        .map(e -> e.getCourse().getCourseName() + " (" + e.getCompletionPercentage() + "%)")
                        .collect(Collectors.joining(", "));
                reply = "Your active enrollments: " + summary + ". Open any course in the Course Player to continue.";
            }
        } else {
            reply = "I'm your context-aware AI Learning Assistant. "
                    + "You have " + enrollments.size() + " active enrollment(s) and " + skills.size() + " tracked skills. "
                    + "Ask me about your course progress, skill gaps, certifications, or use the Study Plan & Practice Quiz tabs!";
        }

        return AiChatResponse.builder()
                .reply(reply)
                .modelUsed("lms-rag-advisor-v2")
                .suggestedActions(List.of("Generate Study Plan", "Take Practice Quiz", "Check Course Progress"))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public StudyPlanResponse generateStudyPlan(Long userId, StudyPlanRequest request) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        int weeks = request.getWeeks() != null && request.getWeeks() > 0 ? Math.min(request.getWeeks(), 12) : 4;
        int hours = request.getHoursPerWeek() != null && request.getHoursPerWeek() > 0 ? request.getHoursPerWeek() : 6;
        String targetRole = (request.getTargetRole() != null && !request.getTargetRole().isBlank())
                ? request.getTargetRole()
                : "Senior Full-Stack & Cloud Engineer";

        List<SkillMatrix> gaps = skillMatrixRepository.findByUserId(userId).stream()
                .sorted(Comparator.comparingInt(SkillMatrix::getGapScore).reversed())
                .toList();
        List<Course> catalog = courseRepository.findByOrganizationIdAndStatusAndDeletedFalse(orgId, CourseStatus.PUBLISHED);

        List<StudyWeek> schedule = new ArrayList<>();
        for (int w = 1; w <= weeks; w++) {
            String focus;
            if (!gaps.isEmpty()) {
                SkillMatrix skill = gaps.get((w - 1) % gaps.size());
                focus = skill.getSkillName() + " (Target Level " + skill.getRequiredLevel() + ")";
            } else if (!catalog.isEmpty()) {
                focus = catalog.get((w - 1) % catalog.size()).getCourseName();
            } else {
                focus = "Core Architecture & Hands-On Practice - Module " + w;
            }

            List<String> tasks = List.of(
                    "Complete 2 core lessons on " + focus,
                    "Practice hands-on exercises & code labs (" + Math.max(2, hours / 2) + " hrs)",
                    "Take an AI Practice Quiz to verify retention"
            );
            schedule.add(StudyWeek.builder()
                    .weekNumber(w)
                    .focusArea(focus)
                    .tasks(tasks)
                    .estimatedHours(hours)
                    .build());
        }

        return StudyPlanResponse.builder()
                .targetRole(targetRole)
                .totalWeeks(weeks)
                .summary(String.format("Personalized %d-week roadmap for %s (%d hrs/week) built from your Skill Matrix and Course Catalog.",
                        weeks, targetRole, hours))
                .schedule(schedule)
                .build();
    }

    @Override
    public PracticeQuizResponse generatePracticeQuiz(PracticeQuizRequest request) {
        String topic = request.getTopic().trim();
        int count = request.getQuestionCount() != null ? Math.min(Math.max(request.getQuestionCount(), 1), 5) : 3;

        List<PracticeQuestion> bank = List.of(
                PracticeQuestion.builder()
                        .question("Which architectural principle best supports scalability and maintainability in " + topic + "?")
                        .options(List.of(
                                "Separation of concerns with modular interfaces",
                                "Tightly coupling UI directly to database tables",
                                "Storing secrets in client-side source code",
                                "Disabling automated testing in CI/CD"))
                        .correctAnswer("Separation of concerns with modular interfaces")
                        .explanation("Modular interfaces decouple components, making " + topic + " systems easier to scale and test.")
                        .build(),
                PracticeQuestion.builder()
                        .question("When troubleshooting performance bottlenecks in " + topic + ", what should you measure first?")
                        .options(List.of(
                                "Latency, throughput, and database query plans",
                                "Font family choices in the stylesheet",
                                "Randomly restarting production servers",
                                "Removing all logging statements"))
                        .correctAnswer("Latency, throughput, and database query plans")
                        .explanation("Observability metrics and query plans pinpoint the exact bottleneck before optimizing.")
                        .build(),
                PracticeQuestion.builder()
                        .question("What is a recommended security best practice when building " + topic + " applications?")
                        .options(List.of(
                                "Enforce least-privilege RBAC and validate all inputs",
                                "Trust client-supplied role parameters without checks",
                                "Disable HTTPS in production",
                                "Share one static admin password across all users"))
                        .correctAnswer("Enforce least-privilege RBAC and validate all inputs")
                        .explanation("Least-privilege authorization and strict input validation prevent privilege escalation and injection.")
                        .build(),
                PracticeQuestion.builder()
                        .question("Which strategy ensures reliable deployments for " + topic + " services?")
                        .options(List.of(
                                "Automated unit/integration tests with health checks",
                                "Manual file copying without version control",
                                "Skipping staging environments",
                                "Hardcoding localhost URLs"))
                        .correctAnswer("Automated unit/integration tests with health checks")
                        .explanation("Automated CI/CD pipelines and health probes catch regressions before traffic is routed.")
                        .build(),
                PracticeQuestion.builder()
                        .question("How do you improve data consistency and responsiveness in " + topic + "?")
                        .options(List.of(
                                "Use transactional boundaries and strategic caching",
                                "Fetch entire tables on every keystroke",
                                "Ignore error handling on network calls",
                                "Store session state in global mutable variables"))
                        .correctAnswer("Use transactional boundaries and strategic caching")
                        .explanation("Transactions protect integrity while caching reduces redundant database load.")
                        .build()
        );

        return PracticeQuizResponse.builder()
                .topic(topic)
                .questions(bank.subList(0, count))
                .build();
    }

    private String buildLearnerContext(List<SkillMatrix> skills, List<CourseEnrollment> enrollments, List<Course> catalog) {
        String enrollStr = enrollments.stream()
                .map(e -> e.getCourse().getCourseName() + " (" + e.getCompletionPercentage() + "%)")
                .collect(Collectors.joining("; "));
        String skillStr = skills.stream()
                .map(s -> s.getSkillName() + " [current=" + s.getCurrentLevel() + ", required=" + s.getRequiredLevel() + ", gap=" + s.getGapScore() + "]")
                .collect(Collectors.joining("; "));
        String catStr = catalog.stream().limit(5).map(Course::getCourseName).collect(Collectors.joining("; "));
        return "Enrollments: " + (enrollStr.isBlank() ? "None" : enrollStr)
                + "\nSkills: " + (skillStr.isBlank() ? "None" : skillStr)
                + "\nCatalog: " + (catStr.isBlank() ? "None" : catStr);
    }
}
