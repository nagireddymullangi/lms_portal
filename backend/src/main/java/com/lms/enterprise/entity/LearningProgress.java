package com.lms.enterprise.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "learning_progress")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LearningProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "learner_id", nullable = false)
    private User learner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(name = "completion_percentage", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal completionPercentage = BigDecimal.ZERO;

    @Column(name = "average_assessment_score", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal averageAssessmentScore = BigDecimal.ZERO;

    @Column(name = "attendance_percentage", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal attendancePercentage = BigDecimal.ZERO;

    @Column(name = "learning_hours", nullable = false, precision = 8, scale = 2)
    @Builder.Default
    private BigDecimal learningHours = BigDecimal.ZERO;

    @Column(name = "last_accessed_at")
    private LocalDateTime lastAccessedAt;

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
}
