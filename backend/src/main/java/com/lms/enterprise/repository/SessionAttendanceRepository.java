package com.lms.enterprise.repository;

import com.lms.enterprise.entity.SessionAttendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SessionAttendanceRepository extends JpaRepository<SessionAttendance, Long> {
    Optional<SessionAttendance> findBySessionIdAndLearnerId(Long sessionId, Long learnerId);
    List<SessionAttendance> findBySessionId(Long sessionId);
}
