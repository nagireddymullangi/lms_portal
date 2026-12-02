package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.AuditLog;
import com.lms.enterprise.repository.AuditLogRepository;
import com.lms.enterprise.security.TenantContext;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/audit-logs")
@RequiredArgsConstructor
@Tag(name = "Audit Management", description = "Security and activity audit trail")
public class AuditController {

    private final AuditLogRepository auditLogRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    @Operation(summary = "List audit logs for current organization")
    public ResponseEntity<ApiResponse<PagedResponse<AuditLog>>> list(@PageableDefault(size = 30) Pageable pageable) {
        Long orgId = TenantContext.getOrganizationId();
        if (orgId != null) {
            return ResponseEntity.ok(ApiResponse.ok(PagedResponse.from(auditLogRepository.findByOrganizationIdOrderByEventTimeDesc(orgId, pageable))));
        }
        return ResponseEntity.ok(ApiResponse.ok(PagedResponse.from(auditLogRepository.findAllByOrderByEventTimeDesc(pageable))));
    }
}
