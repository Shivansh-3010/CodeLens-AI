package com.codelens.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryDto {
    private long totalReviewsCount;
    private long totalProjectsScanned;
    private int averageOverallScore;
    private int averageSecurityScore;
    private int averagePerformanceScore;
    private int averageCleanCodeScore;
    private long totalCriticalIssues;
    private long totalWarningIssues;
    private long totalInfoIssues;
    private Map<String, Long> issuesByCategory; // e.g. "Security" -> 12, "Bug" -> 8
    private List<RecentActivityDto> recentActivities;
}
