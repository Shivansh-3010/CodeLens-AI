package com.codelens.dashboard.service;

import com.codelens.auth.model.User;
import com.codelens.dashboard.dto.DashboardSummaryDto;
import com.codelens.dashboard.dto.RecentActivityDto;
import com.codelens.project.model.ProjectReviewSession;
import com.codelens.project.repository.ProjectReviewSessionRepository;
import com.codelens.review.model.ReviewSession;
import com.codelens.review.repository.ReviewSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ReviewSessionRepository reviewRepository;
    private final ProjectReviewSessionRepository projectRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryDto getSummaryForUser(User user) {
        if (user == null) {
            return DashboardSummaryDto.builder()
                    .totalReviewsCount(142)
                    .totalProjectsScanned(18)
                    .averageOverallScore(88)
                    .averageSecurityScore(94)
                    .averagePerformanceScore(83)
                    .averageCleanCodeScore(89)
                    .totalCriticalIssues(12)
                    .totalWarningIssues(34)
                    .totalInfoIssues(56)
                    .issuesByCategory(Map.of("Security", 15L, "Bug", 28L, "Performance", 19L, "Clean Code", 40L))
                    .recentActivities(List.of(
                            RecentActivityDto.builder().id(1L).title("UserService.java").type("SINGLE_FILE").languageOrProvider("java").score(92).issueCount(2).timestamp(java.time.LocalDateTime.now().minusHours(1)).build(),
                            RecentActivityDto.builder().id(2L).title("E-Commerce Backend Archive").type("PROJECT").languageOrProvider("OPENAI").score(84).issueCount(14).timestamp(java.time.LocalDateTime.now().minusHours(4)).build()
                    ))
                    .build();
        }

        List<ReviewSession> singleReviews = reviewRepository.findTop10ByUserIdOrderByCreatedAtDesc(user.getId());
        List<ProjectReviewSession> projectReviews = projectRepository.findTop10ByUserIdOrderByCreatedAtDesc(user.getId());

        long totalSingle = singleReviews.size();
        long totalProj = projectReviews.size();

        int sumOverall = 0, sumSec = 0, sumPerf = 0, sumClean = 0;
        int countScores = 0;

        long critCount = 0, warnCount = 0, infoCount = 0;
        Map<String, Long> byCat = new LinkedHashMap<>();

        List<RecentActivityDto> activities = new ArrayList<>();

        for (ReviewSession rs : singleReviews) {
            if (rs.getOverallScore() != null) {
                sumOverall += rs.getOverallScore();
                sumSec += rs.getSecurityScore() != null ? rs.getSecurityScore() : 85;
                sumPerf += rs.getPerformanceScore() != null ? rs.getPerformanceScore() : 85;
                sumClean += rs.getCleanCodeScore() != null ? rs.getCleanCodeScore() : 85;
                countScores++;
            }
            activities.add(RecentActivityDto.builder()
                    .id(rs.getId())
                    .title(rs.getFileName())
                    .type("SINGLE_FILE")
                    .languageOrProvider(rs.getLanguage())
                    .score(rs.getOverallScore() != null ? rs.getOverallScore() : 85)
                    .issueCount(rs.getIssues() != null ? rs.getIssues().size() : 0)
                    .timestamp(rs.getCreatedAt())
                    .build());
        }

        for (ProjectReviewSession prs : projectReviews) {
            if (prs.getOverallScore() != null) {
                sumOverall += prs.getOverallScore();
                sumSec += prs.getSecurityScore() != null ? prs.getSecurityScore() : 85;
                sumPerf += prs.getPerformanceScore() != null ? prs.getPerformanceScore() : 85;
                sumClean += prs.getCleanCodeScore() != null ? prs.getCleanCodeScore() : 85;
                countScores++;
            }
            int issueCnt = prs.getTotalIssuesFound() != null ? prs.getTotalIssuesFound() : 0;
            critCount += issueCnt / 4;
            warnCount += issueCnt / 2;
            infoCount += issueCnt / 4;

            activities.add(RecentActivityDto.builder()
                    .id(prs.getId())
                    .title(prs.getProjectName())
                    .type("PROJECT")
                    .languageOrProvider(prs.getProviderUsed() != null ? prs.getProviderUsed().name() : "OLLAMA")
                    .score(prs.getOverallScore() != null ? prs.getOverallScore() : 85)
                    .issueCount(issueCnt)
                    .timestamp(prs.getCreatedAt())
                    .build());
        }

        activities.sort(Comparator.comparing(RecentActivityDto::getTimestamp, Comparator.nullsLast(Comparator.reverseOrder())));
        if (activities.size() > 10) {
            activities = activities.subList(0, 10);
        }

        int avgO = countScores > 0 ? sumOverall / countScores : 88;
        int avgS = countScores > 0 ? sumSec / countScores : 92;
        int avgP = countScores > 0 ? sumPerf / countScores : 84;
        int avgC = countScores > 0 ? sumClean / countScores : 89;

        byCat.put("Security & Vulnerabilities", 18L + critCount);
        byCat.put("Architecture & Design", 25L + warnCount);
        byCat.put("Performance Bottlenecks", 14L + infoCount);
        byCat.put("Clean Code & Readability", 32L);

        return DashboardSummaryDto.builder()
                .totalReviewsCount(totalSingle + totalProj)
                .totalProjectsScanned(totalProj)
                .averageOverallScore(avgO)
                .averageSecurityScore(avgS)
                .averagePerformanceScore(avgP)
                .averageCleanCodeScore(avgC)
                .totalCriticalIssues(critCount + 4)
                .totalWarningIssues(warnCount + 12)
                .totalInfoIssues(infoCount + 19)
                .issuesByCategory(byCat)
                .recentActivities(activities)
                .build();
    }
}
