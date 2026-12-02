package com.lms.enterprise.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "skill_matrix")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SkillMatrix {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "skill_name", nullable = false, length = 120)
    private String skillName;

    @Column(length = 80)
    @Builder.Default
    private String category = "TECHNICAL";

    @Column(name = "current_level", nullable = false)
    @Builder.Default
    private Integer currentLevel = 1;

    @Column(name = "required_level", nullable = false)
    @Builder.Default
    private Integer requiredLevel = 5;

    @Column(name = "assessed_at", nullable = false)
    @Builder.Default
    private LocalDateTime assessedAt = LocalDateTime.now();

    public int getGapScore() {
        return Math.max(requiredLevel - currentLevel, 0);
    }
}
