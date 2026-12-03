package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.OrganizationRequest;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Organization;
import com.lms.enterprise.entity.enums.LmsEnums.BusinessVertical;
import com.lms.enterprise.exception.DuplicateResourceException;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.repository.OrganizationRepository;
import com.lms.enterprise.security.TenantContext;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organizations")
@RequiredArgsConstructor
@Tag(name = "Organizations & Multi-Tenancy", description = "Tenant & subscription management for Super Admins")
public class OrganizationController {

    private final OrganizationRepository organizationRepository;

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "List all tenant organizations")
    public ResponseEntity<ApiResponse<PagedResponse<Organization>>> list(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(PagedResponse.from(organizationRepository.findByDeletedFalse(pageable))));
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Create a new tenant organization")
    public ResponseEntity<ApiResponse<Organization>> create(@Valid @RequestBody OrganizationRequest req) {
        if (organizationRepository.existsByTenantCode(req.getTenantCode())) {
            throw new DuplicateResourceException("Tenant code already exists: " + req.getTenantCode());
        }
        BusinessVertical vertical = req.getBusinessVertical() != null ? req.getBusinessVertical() : BusinessVertical.IT_COMPANIES;
        String label = (req.getLearnerLabel() != null && !req.getLearnerLabel().isBlank())
                ? req.getLearnerLabel()
                : vertical.getDefaultLearnerLabel();

        Organization org = organizationRepository.save(Organization.builder()
                .tenantCode(req.getTenantCode())
                .name(req.getName())
                .orgType(req.getOrgType())
                .businessVertical(vertical)
                .learnerLabel(label)
                .subscriptionPlan(req.getSubscriptionPlan())
                .contactEmail(req.getContactEmail())
                .contactPhone(req.getContactPhone())
                .maxUsers(req.getMaxUsers())
                .build());
        return ResponseEntity.ok(ApiResponse.ok(org, "Organization created"));
    }

    @GetMapping("/current")
    @Operation(summary = "Get current tenant organization & vertical metadata")
    public ResponseEntity<ApiResponse<Organization>> current() {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        return ResponseEntity.ok(ApiResponse.ok(org));
    }

    @PatchMapping("/current/vertical")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    @Operation(summary = "Update current tenant's business vertical and dynamic learner label")
    public ResponseEntity<ApiResponse<Organization>> updateVertical(
            @RequestParam BusinessVertical vertical,
            @RequestParam(required = false) String learnerLabel) {
        Long orgId = TenantContext.getOrganizationId() != null ? TenantContext.getOrganizationId() : 1L;
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        org.setBusinessVertical(vertical);
        org.setLearnerLabel((learnerLabel != null && !learnerLabel.isBlank()) ? learnerLabel : vertical.getDefaultLearnerLabel());
        return ResponseEntity.ok(ApiResponse.ok(organizationRepository.save(org), "Business vertical updated"));
    }
}
