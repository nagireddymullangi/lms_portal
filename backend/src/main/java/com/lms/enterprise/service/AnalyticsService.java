package com.lms.enterprise.service;

import com.lms.enterprise.dto.ModuleDtos.DashboardAnalyticsResponse;

public interface AnalyticsService {
    DashboardAnalyticsResponse getDashboardAnalytics(Long organizationId);
    String exportCourseCompletionCsv(Long organizationId);
}
