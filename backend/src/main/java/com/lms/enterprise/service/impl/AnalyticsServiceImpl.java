package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.ModuleDtos.DashboardAnalyticsResponse;
import com.lms.enterprise.entity.CourseEnrollment;
import com.lms.enterprise.entity.enums.LmsEnums.EnrollmentStatus;
import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import com.lms.enterprise.entity.enums.LmsEnums.UserStatus;
import com.lms.enterprise.repository.*;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.TextStyle;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsServiceImpl implements AnalyticsService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final CertificateRepository certificateRepository;
    private final CandidatePlacementRepository placementRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardAnalyticsResponse getDashboardAnalytics(Long organizationId) {
        Long orgId = organizationId != null ? organizationId
                : (TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L);

        long totalCourses = courseRepository.countByOrganizationIdAndDeletedFalse(orgId);
        long activeLearners = userRepository.countByOrganizationIdAndStatusAndDeletedFalse(orgId, UserStatus.ACTIVE);
        long totalEnrollments = enrollmentRepository.countByOrganizationId(orgId);
        long completedEnrollments = enrollmentRepository.countByOrganizationIdAndStatus(orgId, EnrollmentStatus.COMPLETED);
        double completionPct = totalEnrollments > 0 ? (completedEnrollments * 100.0) / totalEnrollments : 0.0;

        long certs = certificateRepository.countByOrganizationId(orgId);
        long totalPlacements = placementRepository.countByOrganizationId(orgId);
        long placed = placementRepository.countByOrganizationIdAndPlacementStatus(orgId, PlacementStatus.JOINED)
                + placementRepository.countByOrganizationIdAndPlacementStatus(orgId, PlacementStatus.ACCEPTED);
        double placementPct = totalPlacements > 0 ? (placed * 100.0) / totalPlacements : 0.0;

        List<CourseEnrollment> enrollments = enrollmentRepository.findByOrganizationId(orgId, Pageable.unpaged()).getContent();

        Map<String, List<CourseEnrollment>> byMonth = enrollments.stream()
                .filter(e -> e.getEnrolledAt() != null)
                .collect(Collectors.groupingBy(
                        e -> e.getEnrolledAt().getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        LinkedHashMap::new,
                        Collectors.toList()));

        List<Map<String, Object>> monthly = byMonth.isEmpty()
                ? List.of(
                        Map.of("month", "Oct", "enrollments", totalEnrollments, "completions", completedEnrollments),
                        Map.of("month", "Nov", "enrollments", totalEnrollments, "completions", completedEnrollments)
                )
                : byMonth.entrySet().stream()
                        .map(entry -> {
                            long comp = entry.getValue().stream().filter(e -> e.getStatus() == EnrollmentStatus.COMPLETED).count();
                            return Map.<String, Object>of(
                                    "month", entry.getKey(),
                                    "enrollments", entry.getValue().size(),
                                    "completions", comp
                            );
                        })
                        .toList();

        Map<String, List<CourseEnrollment>> byDept = enrollments.stream()
                .collect(Collectors.groupingBy(e -> {
                    String dept = e.getLearner() != null ? e.getLearner().getDepartment() : null;
                    return (dept != null && !dept.isBlank()) ? dept : "General";
                }));

        List<Map<String, Object>> deptProgress = byDept.isEmpty()
                ? List.of(Map.of("department", "Engineering", "completion", Math.round(completionPct)))
                : byDept.entrySet().stream()
                        .map(entry -> {
                            double avg = entry.getValue().stream()
                                    .mapToDouble(e -> e.getCompletionPercentage() != null ? e.getCompletionPercentage().doubleValue() : 0.0)
                                    .average()
                                    .orElse(0.0);
                            return Map.<String, Object>of(
                                    "department", entry.getKey(),
                                    "completion", Math.round(avg * 100.0) / 100.0
                            );
                        })
                        .toList();

        return DashboardAnalyticsResponse.builder()
                .totalCourses(totalCourses)
                .activeLearners(activeLearners)
                .averageCompletionPercentage(Math.round(completionPct * 100.0) / 100.0)
                .certificatesIssued(certs)
                .placementPercentage(Math.round(placementPct * 100.0) / 100.0)
                .monthlyEnrollments(monthly)
                .departmentProgress(deptProgress)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public String exportCourseCompletionCsv(Long organizationId) {
        Long orgId = organizationId != null ? organizationId : 1L;
        StringBuilder sb = new StringBuilder("EnrollmentId,CourseCode,CourseName,Learner,Status,CompletionPct\n");
        for (CourseEnrollment e : enrollmentRepository.findByOrganizationId(orgId, Pageable.unpaged()).getContent()) {
            String courseName = e.getCourse().getCourseName().replace("\"", "\"\"");
            String learnerName = (e.getLearner().getFirstName() + " " + e.getLearner().getLastName()).replace("\"", "\"\"");
            sb.append(e.getId()).append(',')
              .append(e.getCourse().getCourseCode()).append(',')
              .append('"').append(courseName).append('"').append(',')
              .append('"').append(learnerName).append('"').append(',')
              .append(e.getStatus()).append(',')
              .append(e.getCompletionPercentage()).append('\n');
        }
        return sb.toString();
    }
}
