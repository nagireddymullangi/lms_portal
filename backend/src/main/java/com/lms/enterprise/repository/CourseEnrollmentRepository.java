package com.lms.enterprise.repository;

import com.lms.enterprise.entity.CourseBatch;
import com.lms.enterprise.entity.CourseCategory;
import com.lms.enterprise.entity.CourseContent;
import com.lms.enterprise.entity.CourseEnrollment;
import com.lms.enterprise.entity.enums.LmsEnums.EnrollmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseEnrollmentRepository extends JpaRepository<CourseEnrollment, Long> {
    Optional<CourseEnrollment> findByCourseIdAndLearnerId(Long courseId, Long learnerId);
    Page<CourseEnrollment> findByLearnerId(Long learnerId, Pageable pageable);
    Page<CourseEnrollment> findByOrganizationId(Long orgId, Pageable pageable);
    long countByOrganizationIdAndStatus(Long orgId, EnrollmentStatus status);
    long countByOrganizationId(Long orgId);
}
