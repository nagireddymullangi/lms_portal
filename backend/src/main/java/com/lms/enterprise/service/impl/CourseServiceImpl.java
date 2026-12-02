package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.CourseDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.*;
import com.lms.enterprise.entity.enums.LmsEnums.*;
import com.lms.enterprise.exception.BadRequestException;
import com.lms.enterprise.exception.DuplicateResourceException;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.*;
import com.lms.enterprise.security.TenantContext;
import com.lms.enterprise.service.CertificateService;
import com.lms.enterprise.service.CourseService;
import com.lms.enterprise.service.NotificationService;
import com.lms.enterprise.util.Auditable;
import com.lms.enterprise.util.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.MalformedURLException;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final CourseCategoryRepository categoryRepository;
    private final CourseBatchRepository batchRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final CourseContentRepository contentRepository;
    private final ContentCompletionRepository contentCompletionRepository;
    private final LearningProgressRepository learningProgressRepository;
    private final CertificateRepository certificateRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;
    private final NotificationService notificationService;
    private final CertificateService certificateService;
    private final LmsMapper mapper;

    @Override
    @Transactional
    @CacheEvict(value = "courses", allEntries = true)
    @Auditable(action = "CREATE_COURSE", module = "COURSE")
    public CourseResponse createCourse(CourseRequest request) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        if (courseRepository.existsByOrganizationIdAndCourseCode(orgId, request.getCourseCode())) {
            throw new DuplicateResourceException("Course code already exists: " + request.getCourseCode());
        }

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        CourseCategory category = request.getCategoryId() != null
                ? categoryRepository.findById(request.getCategoryId()).orElse(null) : null;
        User trainer = request.getTrainerId() != null
                ? userRepository.findById(request.getTrainerId()).orElse(null) : null;

        Course course = Course.builder()
                .organization(org)
                .category(category)
                .trainer(trainer)
                .courseCode(request.getCourseCode())
                .courseName(request.getCourseName())
                .description(request.getDescription())
                .durationHours(request.getDurationHours())
                .level(request.getLevel())
                .language(request.getLanguage())
                .tags(request.getTags())
                .price(request.getPrice())
                .thumbnail(request.getThumbnail())
                .passPercentage(request.getPassPercentage())
                .status(CourseStatus.DRAFT)
                .build();

        return mapper.toCourseResponse(courseRepository.save(course));
    }

    @Override
    @Transactional
    @CacheEvict(value = "courses", allEntries = true)
    @Auditable(action = "UPDATE_COURSE", module = "COURSE")
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = courseRepository.findById(id)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));

        course.setCourseName(request.getCourseName());
        course.setDescription(request.getDescription());
        course.setDurationHours(request.getDurationHours());
        course.setLevel(request.getLevel());
        course.setLanguage(request.getLanguage());
        course.setTags(request.getTags());
        course.setPrice(request.getPrice());
        course.setThumbnail(request.getThumbnail());
        course.setPassPercentage(request.getPassPercentage());

        return mapper.toCourseResponse(courseRepository.save(course));
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "courses", key = "#id")
    public CourseResponse getCourseById(Long id) {
        Course course = courseRepository.findById(id)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        return mapper.toCourseResponse(course);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<CourseResponse> searchCourses(CourseStatus status, CourseLevel level, String search, Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId();
        return PagedResponse.from(courseRepository.searchCourses(orgId, status, level, search, pageable)
                .map(mapper::toCourseResponse));
    }

    @Override
    @Transactional
    @CacheEvict(value = "courses", allEntries = true)
    @Auditable(action = "CHANGE_COURSE_STATUS", module = "COURSE")
    public CourseResponse changeStatus(Long id, CourseStatus status) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + id));
        course.setStatus(status);
        return mapper.toCourseResponse(courseRepository.save(course));
    }

    @Override
    @Transactional
    @Auditable(action = "ENROLL_COURSE", module = "COURSE")
    public EnrollmentResponse enrollLearner(Long courseId, Long learnerId, Long batchId) {
        if (enrollmentRepository.findByCourseIdAndLearnerId(courseId, learnerId).isPresent()) {
            throw new DuplicateResourceException("Learner is already enrolled in this course");
        }
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));
        User learner = userRepository.findById(learnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Learner not found: " + learnerId));
        CourseBatch batch = batchId != null ? batchRepository.findById(batchId).orElse(null) : null;

        CourseEnrollment enrollment = CourseEnrollment.builder()
                .organization(course.getOrganization())
                .course(course)
                .batch(batch)
                .learner(learner)
                .status(EnrollmentStatus.ENROLLED)
                .build();

        enrollment = enrollmentRepository.save(enrollment);
        notificationService.sendNotification(
                learner.getId(),
                "Enrolled in " + course.getCourseName(),
                "You have been successfully enrolled in " + course.getCourseCode(),
                NotificationChannel.IN_APP,
                NotificationEventType.ENROLLMENT);

        return mapper.toEnrollmentResponse(enrollment);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<EnrollmentResponse> getLearnerEnrollments(Long learnerId, Pageable pageable) {
        return PagedResponse.from(enrollmentRepository.findByLearnerId(learnerId, pageable)
                .map(mapper::toEnrollmentResponse));
    }

    @Override
    @Transactional
    @Auditable(action = "UPLOAD_CONTENT", module = "CONTENT")
    public ContentResponse uploadContent(Long courseId, String title, String description,
                                         ContentType type, String externalUrl, MultipartFile file) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        StorageProvider provider = StorageProvider.EXTERNAL_URL;
        String fileUrl = externalUrl;
        long size = 0L;

        if (file != null && !file.isEmpty()) {
            try {
                StorageService.StorageResult res = storageService.store(file, "course-" + courseId);
                provider = res.provider();
                fileUrl = res.url();
                size = res.sizeBytes();
            } catch (IOException e) {
                throw new BadRequestException("Failed to store uploaded file: " + e.getMessage());
            }
        } else if (externalUrl == null || externalUrl.isBlank()) {
            throw new BadRequestException("Either a file or an external URL must be provided");
        }

        CourseContent content = CourseContent.builder()
                .organization(course.getOrganization())
                .course(course)
                .title(title)
                .description(description)
                .contentType(type)
                .storageProvider(provider)
                .fileUrl(fileUrl)
                .fileSizeBytes(size)
                .approvalStatus(ApprovalStatus.APPROVED)
                .build();

        return mapper.toContentResponse(contentRepository.save(content));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContentResponse> getCourseContents(Long courseId) {
        return contentRepository.findByCourseIdAndDeletedFalseOrderBySequenceOrderAsc(courseId)
                .stream()
                .map(mapper::toContentResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CourseProgressResponse getCourseProgress(Long courseId, Long learnerId) {
        Course course = courseRepository.findById(courseId)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + courseId));

        List<ContentResponse> contents = getCourseContents(courseId);
        var enrollmentOpt = enrollmentRepository.findByCourseIdAndLearnerId(courseId, learnerId);
        List<Long> completedIds = contentCompletionRepository.findByLearnerIdAndCourseId(learnerId, courseId)
                .stream()
                .map(cc -> cc.getContent().getId())
                .toList();

        BigDecimal pct = enrollmentOpt.map(CourseEnrollment::getCompletionPercentage).orElse(BigDecimal.ZERO);
        String certNumber = certificateRepository.findByLearnerIdAndCourseId(learnerId, courseId)
                .map(Certificate::getCertificateNumber)
                .orElse(null);

        return CourseProgressResponse.builder()
                .course(mapper.toCourseResponse(course))
                .enrolled(enrollmentOpt.isPresent())
                .completionPercentage(pct)
                .completedContentIds(completedIds)
                .contents(contents)
                .certificateNumber(certNumber)
                .build();
    }

    @Override
    @Transactional
    @Auditable(action = "COMPLETE_CONTENT", module = "COURSE")
    public CourseProgressResponse markContentComplete(Long courseId, Long contentId, Long learnerId) {
        CourseEnrollment enrollment = enrollmentRepository.findByCourseIdAndLearnerId(courseId, learnerId)
                .orElseThrow(() -> new BadRequestException("You must enroll in the course before tracking progress"));
        CourseContent content = contentRepository.findById(contentId)
                .filter(c -> !c.isDeleted() && c.getCourse().getId().equals(courseId))
                .orElseThrow(() -> new ResourceNotFoundException("Course content not found: " + contentId));

        if (contentCompletionRepository.findByLearnerIdAndContentId(learnerId, contentId).isEmpty()) {
            contentCompletionRepository.save(ContentCompletion.builder()
                    .learner(enrollment.getLearner())
                    .course(enrollment.getCourse())
                    .content(content)
                    .build());
        }

        List<CourseContent> allContents = contentRepository.findByCourseIdAndDeletedFalseOrderBySequenceOrderAsc(courseId);
        long totalContents = allContents.size();
        long completedCount = contentCompletionRepository.countByLearnerIdAndCourseId(learnerId, courseId);

        BigDecimal pct = totalContents == 0
                ? BigDecimal.valueOf(100)
                : BigDecimal.valueOf(completedCount * 100.0 / totalContents).setScale(2, RoundingMode.HALF_UP);
        if (pct.compareTo(BigDecimal.valueOf(100)) > 0) {
            pct = BigDecimal.valueOf(100);
        }

        enrollment.setCompletionPercentage(pct);
        if (pct.compareTo(BigDecimal.valueOf(100)) >= 0) {
            enrollment.setStatus(EnrollmentStatus.COMPLETED);
            if (enrollment.getCompletedAt() == null) {
                enrollment.setCompletedAt(LocalDateTime.now());
            }
        } else if (enrollment.getStatus() == EnrollmentStatus.ENROLLED) {
            enrollment.setStatus(EnrollmentStatus.IN_PROGRESS);
        }
        enrollmentRepository.save(enrollment);

        LearningProgress lp = learningProgressRepository.findByLearnerIdAndCourseId(learnerId, courseId)
                .orElseGet(() -> LearningProgress.builder()
                        .organization(enrollment.getOrganization())
                        .learner(enrollment.getLearner())
                        .course(enrollment.getCourse())
                        .build());
        lp.setCompletionPercentage(pct);
        lp.setLastAccessedAt(LocalDateTime.now());
        lp.setUpdatedAt(LocalDateTime.now());
        learningProgressRepository.save(lp);

        if (pct.compareTo(BigDecimal.valueOf(100)) >= 0) {
            certificateService.issueCertificate(learnerId, courseId);
        }

        return getCourseProgress(courseId, learnerId);
    }

    @Override
    @Transactional(readOnly = true)
    public Resource downloadContentFile(Long contentId) {
        CourseContent content = contentRepository.findById(contentId)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Content not found: " + contentId));
        try {
            Resource resource = storageService.loadAsResource(content.getFileUrl());
            if (resource == null) {
                throw new ResourceNotFoundException("Stored file not found for content: " + contentId);
            }
            return resource;
        } catch (MalformedURLException e) {
            throw new BadRequestException("Invalid file path: " + e.getMessage());
        }
    }
}
