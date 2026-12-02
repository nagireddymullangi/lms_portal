package com.lms.enterprise.repository;

import com.lms.enterprise.entity.CourseContent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseContentRepository extends JpaRepository<CourseContent, Long> {
    List<CourseContent> findByCourseIdAndDeletedFalseOrderBySequenceOrderAsc(Long courseId);
    Page<CourseContent> findByOrganizationIdAndDeletedFalse(Long orgId, Pageable pageable);
}
