package com.lms.enterprise.entity;

import com.lms.enterprise.entity.enums.LmsEnums.InterviewResult;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_rounds")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InterviewRound {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "placement_id", nullable = false)
    private CandidatePlacement placement;

    @Column(name = "round_number", nullable = false)
    @Builder.Default
    private Integer roundNumber = 1;

    @Column(name = "round_name", nullable = false, length = 120)
    private String roundName;

    @Column(name = "scheduled_at", nullable = false)
    private LocalDateTime scheduledAt;

    @Column(name = "interviewer_name", length = 150)
    private String interviewerName;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private InterviewResult result = InterviewResult.PENDING;
}
