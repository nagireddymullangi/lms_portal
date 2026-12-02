package com.lms.enterprise.entity;

import com.lms.enterprise.entity.enums.LmsEnums.RecordStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "branches")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Branch extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(name = "branch_code", nullable = false, length = 50)
    private String branchCode;

    @Column(nullable = false, length = 150)
    private String name;

    private String address;
    private String city;
    private String state;
    private String country;
    private String timezone = "UTC";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private RecordStatus status = RecordStatus.ACTIVE;
}
