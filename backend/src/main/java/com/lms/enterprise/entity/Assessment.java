package com.lms.enterprise.entity;

import com.lms.enterprise.entity.enums.LmsEnums.AssessmentStatus;
import com.lms.enterprise.entity.enums.LmsEnums.AssessmentType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "assessments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Assessment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "assessment_type", nullable = false)
    @Builder.Default
    private AssessmentType assessmentType = AssessmentType.OBJECTIVE;

    @Column(name = "duration_minutes", nullable = false)
    @Builder.Default
    private Integer durationMinutes = 60;

    @Column(name = "total_marks", nullable = false, precision = 8, scale = 2)
    @Builder.Default
    private BigDecimal totalMarks = new BigDecimal("100.00");

    @Column(name = "passing_marks", nullable = false, precision = 8, scale = 2)
    @Builder.Default
    private BigDecimal passingMarks = new BigDecimal("40.00");

    @Column(name = "randomize_questions", nullable = false)
    @Builder.Default
    private boolean randomizeQuestions = true;

    @Column(name = "negative_marking", nullable = false)
    @Builder.Default
    private boolean negativeMarking = false;

    @Column(name = "negative_marks_per_question", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal negativeMarksPerQuestion = BigDecimal.ZERO;

    @Column(name = "due_date")
    private LocalDateTime dueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private AssessmentStatus status = AssessmentStatus.PUBLISHED;

    @OneToMany(mappedBy = "assessment", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Question> questions = new ArrayList<>();
}
