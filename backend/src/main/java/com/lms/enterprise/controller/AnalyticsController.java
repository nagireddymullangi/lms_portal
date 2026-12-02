package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.DashboardAnalyticsResponse;
import com.lms.enterprise.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics & Reports", description = "Dashboard KPIs, department progress, and CSV report exports")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get executive dashboard metrics and chart series")
    public ResponseEntity<ApiResponse<DashboardAnalyticsResponse>> dashboard(
            @RequestParam(required = false) Long organizationId) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getDashboardAnalytics(organizationId)));
    }

    @GetMapping("/export/course-completion")
    @Operation(summary = "Export course completion report as CSV")
    public ResponseEntity<String> exportCompletionCsv(@RequestParam(required = false) Long organizationId) {
        String csv = analyticsService.exportCourseCompletionCsv(organizationId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=course_completion_report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }
}
