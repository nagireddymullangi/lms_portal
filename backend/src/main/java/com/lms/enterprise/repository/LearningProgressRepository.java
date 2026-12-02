package com.lms.enterprise.repository;

import com.lms.enterprise.entity.LearningProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LearningProgressRepository extends JpaRepository<LearningProgress, Long> {
    Optional<LearningProgress> findByLearnerIdAndCourseId(Long learnerId, Long courseId);
    List<LearningProgress> findByLearnerId(Long learnerId);
    List<LearningProgress> findByOrganizationId(Long orgId);
}
