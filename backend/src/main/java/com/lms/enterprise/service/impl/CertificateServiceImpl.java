package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.ModuleDtos.CertificateResponse;
import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Certificate;
import com.lms.enterprise.entity.Course;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.CertificateStatus;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationChannel;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationEventType;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.mapper.LmsMapper;
import com.lms.enterprise.repository.CertificateRepository;
import com.lms.enterprise.repository.CourseRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.service.CertificateService;
import com.lms.enterprise.service.NotificationService;
import com.lms.enterprise.util.Auditable;
import com.lms.enterprise.util.PdfCertificateGenerator;
import com.lms.enterprise.util.QrCodeGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CertificateServiceImpl implements CertificateService {

    private final CertificateRepository certificateRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final QrCodeGenerator qrCodeGenerator;
    private final PdfCertificateGenerator pdfCertificateGenerator;
    private final NotificationService notificationService;
    private final LmsMapper mapper;

    @Value("${lms.app.base-url:http://localhost:8080}")
    private String baseUrl;

    @Override
    @Transactional
    @Auditable(action = "ISSUE_CERTIFICATE", module = "CERTIFICATE")
    public CertificateResponse issueCertificate(Long learnerId, Long courseId) {
        return certificateRepository.findByLearnerIdAndCourseId(learnerId, courseId)
                .map(mapper::toCertificateResponse)
                .orElseGet(() -> {
                    User learner = userRepository.findById(learnerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Learner not found"));
                    Course course = courseRepository.findById(courseId)
                            .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

                    String certNumber = "LMS-" + LocalDate.now().getYear() + "-"
                            + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
                    String verifyUrl = baseUrl + "/api/v1/certificates/verify/" + certNumber;
                    String qrBase64 = qrCodeGenerator.generateQrCodeBase64(verifyUrl);

                    Certificate cert = certificateRepository.save(Certificate.builder()
                            .organization(course.getOrganization())
                            .learner(learner)
                            .course(course)
                            .certificateNumber(certNumber)
                            .qrCodeBase64(qrBase64)
                            .issueDate(LocalDate.now())
                            .expiryDate(LocalDate.now().plusYears(3))
                            .verificationUrl(verifyUrl)
                            .status(CertificateStatus.ACTIVE)
                            .build());

                    notificationService.sendNotification(
                            learner.getId(),
                            "Certificate Issued: " + course.getCourseName(),
                            "Congratulations! Your certificate " + certNumber + " is ready to download.",
                            NotificationChannel.EMAIL,
                            NotificationEventType.CERTIFICATE_ISSUED);

                    return mapper.toCertificateResponse(cert);
                });
    }

    @Override
    @Transactional(readOnly = true)
    public CertificateResponse verifyCertificate(String certificateNumber) {
        Certificate cert = certificateRepository.findByCertificateNumber(certificateNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + certificateNumber));
        return mapper.toCertificateResponse(cert);
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] downloadCertificatePdf(String certificateNumber) {
        Certificate cert = certificateRepository.findByCertificateNumber(certificateNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found: " + certificateNumber));

        return pdfCertificateGenerator.generateCertificatePdf(
                cert.getLearner().getFirstName() + " " + cert.getLearner().getLastName(),
                cert.getCourse().getCourseName(),
                cert.getOrganization().getName(),
                cert.getCertificateNumber(),
                cert.getIssueDate(),
                cert.getVerificationUrl());
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<CertificateResponse> getLearnerCertificates(Long learnerId, Pageable pageable) {
        return PagedResponse.from(certificateRepository.findByLearnerId(learnerId, pageable)
                .map(mapper::toCertificateResponse));
    }
}
