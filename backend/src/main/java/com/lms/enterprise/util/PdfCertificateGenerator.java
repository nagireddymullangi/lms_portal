package com.lms.enterprise.util;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class PdfCertificateGenerator {

    private final QrCodeGenerator qrCodeGenerator;

    public byte[] generateCertificatePdf(String learnerName,
                                         String courseName,
                                         String organizationName,
                                         String certificateNumber,
                                         LocalDate issueDate,
                                         String verificationUrl) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate(), 48, 48, 48, 48);
            PdfWriter.getInstance(document, out);
            document.open();

            Font orgFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(37, 99, 235));
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 30, new Color(15, 23, 42));
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 14, new Color(71, 85, 105));
            Font nameFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, new Color(15, 23, 42));
            Font courseFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, new Color(37, 99, 235));
            Font metaFont = FontFactory.getFont(FontFactory.HELVETICA, 11, new Color(100, 116, 139));

            Paragraph org = new Paragraph(organizationName.toUpperCase(), orgFont);
            org.setAlignment(Element.ALIGN_CENTER);
            document.add(org);

            Paragraph title = new Paragraph("\nCERTIFICATE OF COMPLETION\n\n", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph subtitle = new Paragraph("This is proudly presented to\n", bodyFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            document.add(subtitle);

            Paragraph learner = new Paragraph(learnerName + "\n\n", nameFont);
            learner.setAlignment(Element.ALIGN_CENTER);
            document.add(learner);

            Paragraph completed = new Paragraph("for successfully completing the enterprise program\n", bodyFont);
            completed.setAlignment(Element.ALIGN_CENTER);
            document.add(completed);

            Paragraph course = new Paragraph(courseName + "\n\n", courseFont);
            course.setAlignment(Element.ALIGN_CENTER);
            document.add(course);

            Paragraph meta = new Paragraph(
                    String.format("Certificate No: %s   |   Issued On: %s   |   Verify: %s",
                            certificateNumber, issueDate, verificationUrl),
                    metaFont);
            meta.setAlignment(Element.ALIGN_CENTER);
            document.add(meta);

            byte[] qrPng = qrCodeGenerator.generateQrCodePng(verificationUrl, 110, 110);
            Image qrImage = Image.getInstance(qrPng);
            qrImage.setAlignment(Element.ALIGN_CENTER);
            document.add(qrImage);

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Failed to generate certificate PDF", e);
        }
    }
}
