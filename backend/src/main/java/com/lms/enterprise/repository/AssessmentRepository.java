package com.lms.enterprise.repository;

import com.lms.enterprise.entity.Assessment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AssessmentRepository extends JpaRepository<Assessment, Long> {
    Page<Assessment> findByOrganizationIdAndDeletedFalse(Long orgId, Pageable pageable);
    Page<Assessment> findByCourseIdAndDeletedFalse(Long courseId, Pageable pageable);
    List<Assessment> findByDueDateBetweenAndDeletedFalse(LocalDateTime start, LocalDateTime end);
}
