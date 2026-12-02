package com.lms.enterprise.util;

import com.lms.enterprise.entity.AuditLog;
import com.lms.enterprise.repository.AuditLogRepository;
import com.lms.enterprise.security.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;

@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private final AuditLogRepository auditLogRepository;

    @AfterReturning("@annotation(auditable)")
    public void logActivity(JoinPoint joinPoint, Auditable auditable) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            Long userId = null;
            Long orgId = null;
            String username = "ANONYMOUS";

            if (auth != null && auth.getPrincipal() instanceof UserPrincipal principal) {
                userId = principal.getId();
                orgId = principal.getOrganizationId();
                username = principal.getEmail();
            }

            String ipAddress = "UNKNOWN";
            String device = "UNKNOWN";
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest req = attrs.getRequest();
                ipAddress = req.getRemoteAddr();
                device = req.getHeader("User-Agent") != null ? req.getHeader("User-Agent") : "UNKNOWN";
            }

            saveAuditAsync(orgId, userId, username, auditable.action(), auditable.module(),
                    joinPoint.getSignature().toShortString(), ipAddress, device);
        } catch (Exception ex) {
            log.warn("Audit logging skipped: {}", ex.getMessage());
        }
    }

    @Async
    public void saveAuditAsync(Long orgId, Long userId, String username, String action,
                               String module, String details, String ipAddress, String device) {
        auditLogRepository.save(AuditLog.builder()
                .organizationId(orgId)
                .userId(userId)
                .username(username)
                .action(action)
                .module(module)
                .details(details)
                .ipAddress(ipAddress)
                .device(device.length() > 250 ? device.substring(0, 250) : device)
                .eventTime(LocalDateTime.now())
                .build());
    }
}
