package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.OrganizationRequest;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Organization;
import com.lms.enterprise.exception.DuplicateResourceException;
import com.lms.enterprise.repository.OrganizationRepository;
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
        Organization org = organizationRepository.save(Organization.builder()
                .tenantCode(req.getTenantCode())
                .name(req.getName())
                .orgType(req.getOrgType())
                .subscriptionPlan(req.getSubscriptionPlan())
                .contactEmail(req.getContactEmail())
                .contactPhone(req.getContactPhone())
                .maxUsers(req.getMaxUsers())
                .build());
        return ResponseEntity.ok(ApiResponse.ok(org, "Organization created"));
    }
}
