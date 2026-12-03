package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.LiveSessionRequest;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Course;
import com.lms.enterprise.entity.LiveSession;
import com.lms.enterprise.entity.SessionAttendance;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.exception.UnauthorizedException;
import com.lms.enterprise.repository.CourseRepository;
import com.lms.enterprise.repository.LiveSessionRepository;
import com.lms.enterprise.repository.SessionAttendanceRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/sessions")
@RequiredArgsConstructor
@Tag(name = "Online Learning & Live Sessions", description = "Zoom / MS Teams live classes and attendance tracking")
public class LiveSessionController {

    private final LiveSessionRepository sessionRepository;
    private final SessionAttendanceRepository attendanceRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Schedule a live class session")
    public ResponseEntity<ApiResponse<LiveSession>> schedule(
            @Valid @RequestBody LiveSessionRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        User trainer = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));

        LiveSession session = sessionRepository.save(LiveSession.builder()
                .organization(course.getOrganization())
                .course(course)
                .trainer(trainer)
                .title(req.getTitle())
                .description(req.getDescription())
                .platform(req.getPlatform())
                .meetingLink(req.getMeetingLink())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .build());
        return ResponseEntity.ok(ApiResponse.ok(session, "Live session scheduled"));
    }

    @GetMapping
    @Operation(summary = "List scheduled live sessions")
    public ResponseEntity<ApiResponse<PagedResponse<LiveSession>>> list(@PageableDefault(size = 20) Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        return ResponseEntity.ok(ApiResponse.ok(PagedResponse.from(sessionRepository.findByOrganizationIdAndDeletedFalse(orgId, pageable))));
    }

    @PostMapping("/{sessionId}/attendance")
    @Operation(summary = "Mark learner attendance for a live session")
    public ResponseEntity<ApiResponse<SessionAttendance>> markAttendance(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal UserPrincipal principal) {
        LiveSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        User learner = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SessionAttendance attendance = attendanceRepository.findBySessionIdAndLearnerId(sessionId, learner.getId())
                .orElseGet(() -> attendanceRepository.save(SessionAttendance.builder()
                        .session(session)
                        .learner(learner)
                        .attended(true)
                        .build()));
        return ResponseEntity.ok(ApiResponse.ok(attendance, "Attendance recorded"));
    }

    @DeleteMapping("/{sessionId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Cancel/delete a live session (enforces instructor-level ownership)")
    public ResponseEntity<ApiResponse<Void>> deleteSession(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal UserPrincipal principal) {
        LiveSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        boolean isAdmin = principal.getRoleNames().stream()
                .anyMatch(r -> r.equals("SUPER_ADMIN") || r.equals("ORG_ADMIN"));
        if (!isAdmin && !session.getTrainer().getId().equals(principal.getId())) {
            throw new UnauthorizedException("Instructors can only manage their own live sessions");
        }
        session.setDeleted(true);
        sessionRepository.save(session);
        return ResponseEntity.ok(ApiResponse.ok(null, "Live session deleted"));
    }
}
