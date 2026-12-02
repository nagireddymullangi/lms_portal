package com.lms.enterprise.entity;

import com.lms.enterprise.entity.enums.LmsEnums.PlacementStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "placements")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CandidatePlacement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private User candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_opening_id", nullable = false)
    private JobOpening jobOpening;

    @Enumerated(EnumType.STRING)
    @Column(name = "placement_status", nullable = false)
    @Builder.Default
    private PlacementStatus placementStatus = PlacementStatus.APPLIED;

    @Column(name = "offered_ctc", length = 100)
    private String offeredCtc;

    @Column(name = "offer_date")
    private LocalDate offerDate;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "placement", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<InterviewRound> interviewRounds = new ArrayList<>();
}
