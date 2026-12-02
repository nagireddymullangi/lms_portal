package com.lms.enterprise.repository;

import com.lms.enterprise.entity.SkillMatrix;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SkillMatrixRepository extends JpaRepository<SkillMatrix, Long> {
    List<SkillMatrix> findByUserId(Long userId);
    List<SkillMatrix> findByOrganizationId(Long orgId);
}
