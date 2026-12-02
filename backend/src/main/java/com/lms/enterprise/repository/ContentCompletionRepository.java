package com.lms.enterprise.repository;

import com.lms.enterprise.entity.ContentCompletion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContentCompletionRepository extends JpaRepository<ContentCompletion, Long> {
    Optional<ContentCompletion> findByLearnerIdAndContentId(Long learnerId, Long contentId);
    List<ContentCompletion> findByLearnerIdAndCourseId(Long learnerId, Long courseId);
    long countByLearnerIdAndCourseId(Long learnerId, Long courseId);
}
