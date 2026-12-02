package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.CertificateResponse;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.security.UserPrincipal;
import com.lms.enterprise.service.CertificateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/certificates")
@RequiredArgsConstructor
@Tag(name = "Certification", description = "Automated QR-verified PDF certificate issuance and verification")
public class CertificateController {

    private final CertificateService certificateService;

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER')")
    @Operation(summary = "Issue a certificate for a learner and course")
    public ResponseEntity<ApiResponse<CertificateResponse>> issue(
            @RequestParam Long learnerId,
            @RequestParam Long courseId) {
        return ResponseEntity.ok(ApiResponse.ok(certificateService.issueCertificate(learnerId, courseId), "Certificate issued"));
    }

    @GetMapping("/verify/{certificateNumber}")
    @Operation(summary = "Publicly verify a certificate by certificate number")
    public ResponseEntity<ApiResponse<CertificateResponse>> verify(@PathVariable String certificateNumber) {
        return ResponseEntity.ok(ApiResponse.ok(certificateService.verifyCertificate(certificateNumber)));
    }

    @GetMapping("/{certificateNumber}/download")
    @Operation(summary = "Download certificate PDF with embedded QR code")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable String certificateNumber) {
        byte[] pdf = certificateService.downloadCertificatePdf(certificateNumber);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + certificateNumber + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/my-certificates")
    @Operation(summary = "List certificates earned by current learner")
    public ResponseEntity<ApiResponse<PagedResponse<CertificateResponse>>> myCertificates(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(certificateService.getLearnerCertificates(principal.getId(), pageable)));
    }
}
