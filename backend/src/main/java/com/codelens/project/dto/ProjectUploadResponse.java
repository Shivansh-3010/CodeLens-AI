package com.codelens.project.dto;

import com.codelens.review.dto.ScoreDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectUploadResponse {
    private Long id;
    private String projectName;
    private String providerUsed;
    private int totalFilesScanned;
    private int totalIssuesFound;
    private String architectureSummary;
    private String dependencyAudit;
    private ScoreDto overallScores;
    private List<ProjectFileReviewDto> fileReviews;
    private LocalDateTime reviewedAt;
}
