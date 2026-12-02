package com.lms.enterprise.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "course_categories")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CourseCategory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 120)
    private String slug;

    @Column(length = 500)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private CourseCategory parent;
}
