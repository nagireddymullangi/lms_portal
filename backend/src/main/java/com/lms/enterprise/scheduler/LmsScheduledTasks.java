package com.lms.enterprise.scheduler;

import com.lms.enterprise.entity.Assessment;
import com.lms.enterprise.entity.Certificate;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationChannel;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationEventType;
import com.lms.enterprise.repository.AssessmentRepository;
import com.lms.enterprise.repository.CertificateRepository;
import com.lms.enterprise.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class LmsScheduledTasks {

    private final AssessmentRepository assessmentRepository;
    private final CertificateRepository certificateRepository;
    private final NotificationService notificationService;

    @Scheduled(cron = "0 0 8 * * *")
    public void sendDueAssessmentReminders() {
        LocalDateTime now = LocalDateTime.now();
        List<Assessment> upcoming = assessmentRepository.findByDueDateBetweenAndDeletedFalse(now, now.plusDays(2));
        log.info("Scheduled check: {} assessments due within 48 hours", upcoming.size());
    }

    @Scheduled(cron = "0 30 8 * * *")
    public void checkExpiringCertificates() {
        LocalDate today = LocalDate.now();
        List<Certificate> expiring = certificateRepository.findByExpiryDateBetween(today, today.plusDays(30));
        expiring.forEach(cert -> notificationService.sendNotification(
                cert.getLearner().getId(),
                "Certificate Expiring Soon: " + cert.getCourse().getCourseName(),
                "Your certificate " + cert.getCertificateNumber() + " expires on " + cert.getExpiryDate(),
                NotificationChannel.IN_APP,
                NotificationEventType.CERTIFICATE_ISSUED
        ));
        log.info("Scheduled check: {} certificates expiring within 30 days", expiring.size());
    }
}
