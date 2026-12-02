package com.lms.enterprise.service;

import com.lms.enterprise.dto.CourseDtos.*;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.enums.LmsEnums.ContentType;
import com.lms.enterprise.entity.enums.LmsEnums.CourseLevel;
import com.lms.enterprise.entity.enums.LmsEnums.CourseStatus;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CourseService {
    CourseResponse createCourse(CourseRequest request);
    CourseResponse updateCourse(Long id, CourseRequest request);
    CourseResponse getCourseById(Long id);
    PagedResponse<CourseResponse> searchCourses(CourseStatus status, CourseLevel level, String search, Pageable pageable);
    CourseResponse changeStatus(Long id, CourseStatus status);
    EnrollmentResponse enrollLearner(Long courseId, Long learnerId, Long batchId);
    PagedResponse<EnrollmentResponse> getLearnerEnrollments(Long learnerId, Pageable pageable);
    ContentResponse uploadContent(Long courseId, String title, String description, ContentType type, String externalUrl, MultipartFile file);
    List<ContentResponse> getCourseContents(Long courseId);
    CourseProgressResponse getCourseProgress(Long courseId, Long learnerId);
    CourseProgressResponse markContentComplete(Long courseId, Long contentId, Long learnerId);
    Resource downloadContentFile(Long contentId);
}
