package com.lms.enterprise.service;

import com.lms.enterprise.dto.ModuleDtos.CertificateResponse;
import com.lms.enterprise.dto.PagedResponse;
import org.springframework.data.domain.Pageable;

public interface CertificateService {
    CertificateResponse issueCertificate(Long learnerId, Long courseId);
    CertificateResponse verifyCertificate(String certificateNumber);
    byte[] downloadCertificatePdf(String certificateNumber);
    PagedResponse<CertificateResponse> getLearnerCertificates(Long learnerId, Pageable pageable);
}
