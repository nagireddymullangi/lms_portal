package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Course;
import com.lms.enterprise.entity.enums.LmsEnums.CourseLevel;
import com.lms.enterprise.entity.enums.LmsEnums.CourseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    boolean existsByOrganizationIdAndCourseCode(Long orgId, String courseCode);

    @Query("""
        SELECT c FROM Course c
        WHERE c.deleted = false
          AND (:orgId IS NULL OR c.organization.id = :orgId)
          AND (:status IS NULL OR c.status = :status)
          AND (:level IS NULL OR c.level = :level)
          AND (:search IS NULL OR LOWER(c.courseName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.courseCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.tags) LIKE LOWER(CONCAT('%', :search, '%')))
    """)
    Page<Course> searchCourses(@Param("orgId") Long orgId,
                               @Param("status") CourseStatus status,
                               @Param("level") CourseLevel level,
                               @Param("search") String search,
                               Pageable pageable);

    List<Course> findByOrganizationIdAndStatusAndDeletedFalse(Long orgId, CourseStatus status);
    long countByOrganizationIdAndDeletedFalse(Long orgId);
}
