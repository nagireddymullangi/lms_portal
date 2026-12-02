package com.lms.enterprise.dto;

import com.lms.enterprise.entity.enums.LmsEnums.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class CourseDtos {
    private CourseDtos() {}

    @Data
    public static class CourseRequest {
        @NotBlank private String courseCode;
        @NotBlank private String courseName;
        private String description;
        @NotNull private Integer durationHours;
        private CourseLevel level = CourseLevel.BEGINNER;
        private String language = "English";
        private String tags;
        private BigDecimal price = BigDecimal.ZERO;
        private String thumbnail;
        private Long categoryId;
        private Long trainerId;
        private BigDecimal passPercentage = new BigDecimal("60.00");
    }

    @Data
    @Builder
    public static class CourseResponse {
        private Long id;
        private Long organizationId;
        private String courseCode;
        private String courseName;
        private String description;
        private Integer durationHours;
        private CourseLevel level;
        private String language;
        private String tags;
        private BigDecimal price;
        private String thumbnail;
        private CourseStatus status;
        private BigDecimal passPercentage;
        private String categoryName;
        private String trainerName;
    }

    @Data
    @Builder
    public static class EnrollmentResponse {
        private Long id;
        private Long courseId;
        private String courseCode;
        private String courseName;
        private Long learnerId;
        private String learnerName;
        private EnrollmentStatus status;
        private BigDecimal completionPercentage;
        private LocalDateTime enrolledAt;
        private LocalDateTime completedAt;
    }

    @Data
    @Builder
    public static class ContentResponse {
        private Long id;
        private Long courseId;
        private String title;
        private String description;
        private ContentType contentType;
        private StorageProvider storageProvider;
        private String fileUrl;
        private Long fileSizeBytes;
        private Integer durationMinutes;
        private Integer version;
        private ApprovalStatus approvalStatus;
        private String tags;
    }

    @Data
    @Builder
    public static class CourseProgressResponse {
        private CourseResponse course;
        private boolean enrolled;
        private BigDecimal completionPercentage;
        private List<Long> completedContentIds;
        private List<ContentResponse> contents;
        private String certificateNumber;
    }
}
