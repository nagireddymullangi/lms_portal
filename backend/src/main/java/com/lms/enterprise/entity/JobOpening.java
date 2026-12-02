package com.lms.enterprise.entity;

import com.lms.enterprise.entity.enums.LmsEnums.JobStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "job_openings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class JobOpening extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "required_skills", length = 500)
    private String requiredSkills;

    @Column(length = 150)
    private String location;

    @Column(name = "salary_package", length = 100)
    private String salaryPackage;

    @Column(name = "positions_count", nullable = false)
    @Builder.Default
    private Integer positionsCount = 1;

    @Column(name = "application_deadline")
    private LocalDate applicationDeadline;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private JobStatus status = JobStatus.OPEN;
}
