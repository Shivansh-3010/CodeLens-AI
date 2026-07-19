package com.codelens.project.service;

import com.codelens.ai.service.AIGatewayService;
import com.codelens.auth.model.AIProvider;
import com.codelens.auth.model.User;
import com.codelens.project.dto.ProjectFileReviewDto;
import com.codelens.project.dto.ProjectUploadResponse;
import com.codelens.project.model.ProjectFileFinding;
import com.codelens.project.model.ProjectReviewSession;
import com.codelens.project.repository.ProjectReviewSessionRepository;
import com.codelens.review.dto.CodeReviewRequest;
import com.codelens.review.dto.CodeReviewResponse;
import com.codelens.review.dto.ReviewIssueDto;
import com.codelens.review.dto.ScoreDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectReviewService {

    private final ZipProjectService zipProjectService;
    private final AIGatewayService aiGatewayService;
    private final ProjectReviewSessionRepository sessionRepository;

    @Transactional
    public ProjectUploadResponse reviewProject(MultipartFile file, String providerOverride, User user) {
        log.info("Starting project upload and review for user {}, provider override: {}", user != null ? user.getUsername() : "anon", providerOverride);
        ZipProjectService.ExtractedProject project = zipProjectService.extractAndFilter(file, user);
        return reviewExtractedProject(project, providerOverride, user);
    }

    @Transactional
    public ProjectUploadResponse reviewExtractedProject(ZipProjectService.ExtractedProject project, String providerOverride, User user) {
        Map<String, String> sourceFiles = project.getSourceFiles();

        List<ProjectFileReviewDto> fileReviews = new ArrayList<>();
        int totalSecurityScore = 0;
        int totalPerformanceScore = 0;
        int totalCleanCodeScore = 0;
        int totalDesignScore = 0;
        int totalIssues = 0;

        // Pick top 8 most critical / largest source code files to run deep LLM scan (to stay responsive and within token windows)
        List<Map.Entry<String, String>> entriesToScan = sourceFiles.entrySet().stream()
                .sorted((a, b) -> Integer.compare(b.getValue().length(), a.getValue().length()))
                .limit(8)
                .collect(Collectors.toList());

        for (Map.Entry<String, String> entry : entriesToScan) {
            String filePath = entry.getKey();
            String content = entry.getValue();
            String lang = ZipProjectService.detectLanguage(filePath);

            try {
                CodeReviewRequest req = CodeReviewRequest.builder()
                        .code(content)
                        .language(lang)
                        .fileName(filePath)
                        .providerOverride(providerOverride)
                        .build();

                CodeReviewResponse fileRes = aiGatewayService.runReview(req, user);

                fileReviews.add(ProjectFileReviewDto.builder()
                        .filePath(filePath)
                        .language(lang)
                        .scores(fileRes.getScores())
                        .issues(fileRes.getIssues() != null ? fileRes.getIssues() : List.of())
                        .build());

                if (fileRes.getScores() != null) {
                    totalSecurityScore += fileRes.getScores().getSecurityScore();
                    totalPerformanceScore += fileRes.getScores().getPerformanceScore();
                    totalCleanCodeScore += fileRes.getScores().getCleanCodeScore();
                    totalDesignScore += fileRes.getScores().getDesignPatternScore();
                } else {
                    totalSecurityScore += 80;
                    totalPerformanceScore += 80;
                    totalCleanCodeScore += 80;
                    totalDesignScore += 80;
                }

                if (fileRes.getIssues() != null) {
                    totalIssues += fileRes.getIssues().size();
                }

            } catch (Exception e) {
                log.warn("Failed to run AI scan on file {}: {}", filePath, e.getMessage());
            }
        }

        int scannedCount = Math.max(1, fileReviews.size());
        ScoreDto overallScores = ScoreDto.builder()
                .securityScore(totalSecurityScore / scannedCount)
                .performanceScore(totalPerformanceScore / scannedCount)
                .cleanCodeScore(totalCleanCodeScore / scannedCount)
                .designPatternScore(totalDesignScore / scannedCount)
                .overallScore((totalSecurityScore + totalPerformanceScore + totalCleanCodeScore + totalDesignScore) / (4 * scannedCount))
                .build();

        String archSummary = String.format("Project '%s' analyzed across %d key source modules out of %d total filtered files. Overall architecture shows an average quality rating of %d/100. %d total code flaws or refactoring targets detected.",
                project.getProjectName(), scannedCount, sourceFiles.size(), overallScores.getOverallScore(), totalIssues);

        ProjectReviewSession session = ProjectReviewSession.builder()
                .user(user)
                .projectName(project.getProjectName())
                .providerUsed(tryParseProvider(providerOverride, user))
                .totalFilesScanned(sourceFiles.size())
                .totalIssuesFound(totalIssues)
                .architectureSummary(archSummary)
                .dependencyAudit(project.getDependencyAuditSummary())
                .overallScore(overallScores.getOverallScore())
                .securityScore(overallScores.getSecurityScore())
                .performanceScore(overallScores.getPerformanceScore())
                .cleanCodeScore(overallScores.getCleanCodeScore())
                .designPatternScore(overallScores.getDesignPatternScore())
                .build();

        for (ProjectFileReviewDto frev : fileReviews) {
            if (frev.getIssues() != null) {
                for (ReviewIssueDto idto : frev.getIssues()) {
                    ProjectFileFinding finding = ProjectFileFinding.builder()
                            .projectReviewSession(session)
                            .filePath(frev.getFilePath())
                            .language(frev.getLanguage())
                            .issueId(idto.getId())
                            .category(idto.getCategory())
                            .severity(idto.getSeverity())
                            .title(idto.getTitle())
                            .description(idto.getDescription())
                            .startLine(idto.getStartLine())
                            .endLine(idto.getEndLine())
                            .suggestedFix(idto.getSuggestedFix())
                            .explanation(idto.getExplanation())
                            .build();
                    session.getFileFindings().add(finding);
                }
            }
        }

        ProjectReviewSession saved = sessionRepository.save(session);

        return ProjectUploadResponse.builder()
                .id(saved.getId())
                .projectName(saved.getProjectName())
                .providerUsed(saved.getProviderUsed().name())
                .totalFilesScanned(saved.getTotalFilesScanned())
                .totalIssuesFound(saved.getTotalIssuesFound())
                .architectureSummary(saved.getArchitectureSummary())
                .dependencyAudit(saved.getDependencyAudit())
                .overallScores(overallScores)
                .fileReviews(fileReviews)
                .reviewedAt(saved.getCreatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<ProjectUploadResponse> getUserProjectHistory(User user) {
        if (user == null) return List.of();
        List<ProjectReviewSession> sessions = sessionRepository.findTop10ByUserIdOrderByCreatedAtDesc(user.getId());
        return sessions.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private AIProvider tryParseProvider(String override, User user) {
        if (override != null && !override.isBlank()) {
            try {
                return AIProvider.valueOf(override.toUpperCase());
            } catch (Exception ignored) {}
        }
        return user != null && user.getAiProvider() != null ? user.getAiProvider() : AIProvider.OLLAMA;
    }

    private ProjectUploadResponse toResponse(ProjectReviewSession session) {
        ScoreDto scores = ScoreDto.builder()
                .overallScore(session.getOverallScore() != null ? session.getOverallScore() : 80)
                .securityScore(session.getSecurityScore() != null ? session.getSecurityScore() : 80)
                .performanceScore(session.getPerformanceScore() != null ? session.getPerformanceScore() : 80)
                .cleanCodeScore(session.getCleanCodeScore() != null ? session.getCleanCodeScore() : 80)
                .designPatternScore(session.getDesignPatternScore() != null ? session.getDesignPatternScore() : 80)
                .build();

        return ProjectUploadResponse.builder()
                .id(session.getId())
                .projectName(session.getProjectName())
                .providerUsed(session.getProviderUsed() != null ? session.getProviderUsed().name() : "OLLAMA")
                .totalFilesScanned(session.getTotalFilesScanned())
                .totalIssuesFound(session.getTotalIssuesFound())
                .architectureSummary(session.getArchitectureSummary())
                .dependencyAudit(session.getDependencyAudit())
                .overallScores(scores)
                .fileReviews(List.of()) // Summary view
                .reviewedAt(session.getCreatedAt())
                .build();
    }
}
