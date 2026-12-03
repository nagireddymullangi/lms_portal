package com.lms.enterprise.repository;

import com.lms.enterprise.entity.InterviewRound;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewRoundRepository extends JpaRepository<InterviewRound, Long> {
    List<InterviewRound> findByPlacementIdOrderByRoundNumberAsc(Long placementId);
}
