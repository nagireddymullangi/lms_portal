package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.CourseDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.enums.LmsEnums.ContentType;
import com.lms.enterprise.entity.enums.LmsEnums.CourseLevel;
import com.lms.enterprise.entity.enums.LmsEnums.CourseStatus;
import com.lms.enterprise.security.UserPrincipal;
import com.lms.enterprise.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
@Tag(name = "Courses & Content", description = "Course catalog, enrollment, and content library")
public class CourseController {

    private final CourseService courseService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Create a new course")
    public ResponseEntity<ApiResponse<CourseResponse>> create(@Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.createCourse(request), "Course created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Update an existing course")
    public ResponseEntity<ApiResponse<CourseResponse>> update(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.updateCourse(id, request), "Course updated"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get course details by ID")
    public ResponseEntity<ApiResponse<CourseResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.getCourseById(id)));
    }

    @GetMapping
    @Operation(summary = "Search, filter, and paginate courses")
    public ResponseEntity<ApiResponse<PagedResponse<CourseResponse>>> search(
            @RequestParam(required = false) CourseStatus status,
            @RequestParam(required = false) CourseLevel level,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 12) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.searchCourses(status, level, search, pageable)));
    }

    @PatchMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Publish course")
    public ResponseEntity<ApiResponse<CourseResponse>> publish(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.changeStatus(id, CourseStatus.PUBLISHED), "Course published"));
    }

    @PatchMapping("/{id}/archive")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    @Operation(summary = "Archive course")
    public ResponseEntity<ApiResponse<CourseResponse>> archive(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.changeStatus(id, CourseStatus.ARCHIVED), "Course archived"));
    }

    @PostMapping("/{courseId}/enroll")
    @Operation(summary = "Enroll current or specified learner into a course")
    public ResponseEntity<ApiResponse<EnrollmentResponse>> enroll(
            @PathVariable Long courseId,
            @RequestParam(required = false) Long learnerId,
            @RequestParam(required = false) Long batchId,
            @AuthenticationPrincipal UserPrincipal principal) {
        boolean isPrivileged = principal.getRoleNames().stream()
                .anyMatch(r -> r.equals("SUPER_ADMIN") || r.equals("ORG_ADMIN") || r.equals("HR_MANAGER"));
        Long targetLearner = (learnerId != null && isPrivileged) ? learnerId : principal.getId();
        return ResponseEntity.ok(ApiResponse.ok(courseService.enrollLearner(courseId, targetLearner, batchId), "Enrolled successfully"));
    }

    @GetMapping("/my-enrollments")
    @Operation(summary = "Get current learner's enrolled courses")
    public ResponseEntity<ApiResponse<PagedResponse<EnrollmentResponse>>> myEnrollments(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.getLearnerEnrollments(principal.getId(), pageable)));
    }

    @PostMapping(value = "/{courseId}/contents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Upload video, PDF, PPT, document, SCORM, or external URL content")
    public ResponseEntity<ApiResponse<ContentResponse>> uploadContent(
            @PathVariable Long courseId,
            @RequestParam String title,
            @RequestParam(required = false) String description,
            @RequestParam ContentType type,
            @RequestParam(required = false) String externalUrl,
            @RequestPart(required = false) MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.ok(
                courseService.uploadContent(courseId, title, description, type, externalUrl, file),
                "Content uploaded"));
    }

    @GetMapping("/{courseId}/contents")
    @Operation(summary = "List course learning contents")
    public ResponseEntity<ApiResponse<List<ContentResponse>>> contents(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.getCourseContents(courseId)));
    }

    @GetMapping("/{courseId}/progress")
    @Operation(summary = "Get course details, contents, and current learner's completion progress")
    public ResponseEntity<ApiResponse<CourseProgressResponse>> progress(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(courseService.getCourseProgress(courseId, principal.getId())));
    }

    @PostMapping("/{courseId}/contents/{contentId}/complete")
    @Operation(summary = "Mark a course content lesson as completed and recalculate progress")
    public ResponseEntity<ApiResponse<CourseProgressResponse>> markComplete(
            @PathVariable Long courseId,
            @PathVariable Long contentId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                courseService.markContentComplete(courseId, contentId, principal.getId()),
                "Lesson marked as completed"));
    }

    @GetMapping("/contents/{contentId}/download")
    @Operation(summary = "Download an uploaded course content file")
    public ResponseEntity<Resource> downloadContent(@PathVariable Long contentId) {
        Resource resource = courseService.downloadContentFile(contentId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
