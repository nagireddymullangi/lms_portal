package com.lms.enterprise.repository;

import com.lms.enterprise.entity.CourseCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseCategoryRepository extends JpaRepository<CourseCategory, Long> {
    List<CourseCategory> findByOrganizationIdAndDeletedFalse(Long organizationId);
}
