package com.lms.enterprise.entity;

import com.lms.enterprise.entity.enums.LmsEnums.*;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "organizations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Organization extends BaseEntity {

    @Column(name = "tenant_code", nullable = false, unique = true, length = 50)
    private String tenantCode;

    @Column(nullable = false, length = 200)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "org_type", nullable = false)
    @Builder.Default
    private OrgType orgType = OrgType.ENTERPRISE;

    @Enumerated(EnumType.STRING)
    @Column(name = "business_vertical")
    @Builder.Default
    private BusinessVertical businessVertical = BusinessVertical.IT_COMPANIES;

    @Column(name = "learner_label", length = 60)
    private String learnerLabel;

    public String resolveLearnerLabel() {
        if (learnerLabel != null && !learnerLabel.isBlank()) {
            return learnerLabel;
        }
        return businessVertical != null ? businessVertical.getDefaultLearnerLabel() : "Learner";
    }

    @Enumerated(EnumType.STRING)
    @Column(name = "subscription_plan", nullable = false)
    @Builder.Default
    private SubscriptionPlan subscriptionPlan = SubscriptionPlan.ENTERPRISE;

    @Enumerated(EnumType.STRING)
    @Column(name = "subscription_status", nullable = false)
    @Builder.Default
    private SubscriptionStatus subscriptionStatus = SubscriptionStatus.ACTIVE;

    @Column(name = "subscription_expires_at")
    private LocalDateTime subscriptionExpiresAt;

    @Column(name = "max_users", nullable = false)
    @Builder.Default
    private Integer maxUsers = 1000;

    @Column(name = "contact_email", nullable = false, length = 150)
    private String contactEmail;

    @Column(name = "contact_phone", length = 30)
    private String contactPhone;

    private String website;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private RecordStatus status = RecordStatus.ACTIVE;
}
