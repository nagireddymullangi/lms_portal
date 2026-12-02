package com.lms.enterprise.repository;

import com.lms.enterprise.entity.CourseBatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseBatchRepository extends JpaRepository<CourseBatch, Long> {
    List<CourseBatch> findByCourseIdAndDeletedFalse(Long courseId);
    List<CourseBatch> findByOrganizationIdAndDeletedFalse(Long organizationId);
}
