package com.lms.enterprise.repository;

import com.lms.enterprise.entity.LiveSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LiveSessionRepository extends JpaRepository<LiveSession, Long> {
    Page<LiveSession> findByOrganizationIdAndDeletedFalse(Long orgId, Pageable pageable);
    Page<LiveSession> findByCourseIdAndDeletedFalse(Long courseId, Pageable pageable);
}
