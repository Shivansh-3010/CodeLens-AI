package com.codelens.review.service;

import com.codelens.ai.service.AIGatewayService;
import com.codelens.auth.model.AIProvider;
import com.codelens.auth.model.User;
import com.codelens.review.dto.*;
import com.codelens.review.model.ReviewIssue;
import com.codelens.review.model.ReviewSession;
import com.codelens.review.repository.ReviewSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReviewService {

    private final AIGatewayService aiGatewayService;
    private final ReviewSessionRepository reviewSessionRepository;

    @Transactional
    @Cacheable(value = "reviews", key = "#request.code.hashCode() + '-' + #request.language + '-' + (#request.providerOverride != null ? #request.providerOverride : '')", condition = "#request.code.length() < 10000")
    public CodeReviewResponse reviewCode(CodeReviewRequest request, User user) {
        CodeReviewResponse aiResponse = aiGatewayService.runReview(request, user);

        ReviewSession session = ReviewSession.builder()
                .user(user)
                .fileName(request.getFileName() != null ? request.getFileName() : "Untitled." + request.getLanguage())
                .language(request.getLanguage())
                .originalCode(request.getCode())
                .providerUsed(tryParseProvider(aiResponse.getProviderUsed()))
                .summary(aiResponse.getSummary())
                .overallScore(aiResponse.getScores() != null ? aiResponse.getScores().getOverallScore() : 80)
                .securityScore(aiResponse.getScores() != null ? aiResponse.getScores().getSecurityScore() : 80)
                .performanceScore(aiResponse.getScores() != null ? aiResponse.getScores().getPerformanceScore() : 80)
                .cleanCodeScore(aiResponse.getScores() != null ? aiResponse.getScores().getCleanCodeScore() : 80)
                .designPatternScore(aiResponse.getScores() != null ? aiResponse.getScores().getDesignPatternScore() : 80)
                .build();

        if (aiResponse.getIssues() != null) {
            for (ReviewIssueDto dto : aiResponse.getIssues()) {
                ReviewIssue issue = ReviewIssue.builder()
                        .reviewSession(session)
                        .issueId(dto.getId())
                        .category(dto.getCategory())
                        .severity(dto.getSeverity())
                        .title(dto.getTitle())
                        .description(dto.getDescription())
                        .startLine(dto.getStartLine())
                        .endLine(dto.getEndLine())
                        .suggestedFix(dto.getSuggestedFix())
                        .explanation(dto.getExplanation())
                        .build();
                session.getIssues().add(issue);
            }
        }

        ReviewSession savedSession = reviewSessionRepository.save(session);
        aiResponse.setSessionId(savedSession.getId());
        return aiResponse;
    }

    @Transactional(readOnly = true)
    public List<CodeReviewResponse> getUserHistory(User user) {
        if (user == null) return List.of();
        List<ReviewSession> sessions = reviewSessionRepository.findTop10ByUserIdOrderByCreatedAtDesc(user.getId());
        return sessions.stream().map(this::toResponseDto).collect(Collectors.toList());
    }

    public String explainIssue(ExplainRequest request, User user) {
        return aiGatewayService.runExplain(request, user);
    }

    public String generateFix(FixRequest request, User user) {
        return aiGatewayService.runFix(request, user);
    }

    public String generateTestCases(CodeReviewRequest request, User user) {
        return aiGatewayService.runTestCases(request, user);
    }

    public String generateDocumentation(CodeReviewRequest request, User user) {
        return aiGatewayService.runDocumentation(request, user);
    }

    private AIProvider tryParseProvider(String providerName) {
        if (providerName == null) return AIProvider.OLLAMA;
        try {
            return AIProvider.valueOf(providerName.toUpperCase());
        } catch (Exception e) {
            return AIProvider.OLLAMA;
        }
    }

    private CodeReviewResponse toResponseDto(ReviewSession session) {
        ScoreDto scores = ScoreDto.builder()
                .overallScore(session.getOverallScore() != null ? session.getOverallScore() : 80)
                .securityScore(session.getSecurityScore() != null ? session.getSecurityScore() : 80)
                .performanceScore(session.getPerformanceScore() != null ? session.getPerformanceScore() : 80)
                .cleanCodeScore(session.getCleanCodeScore() != null ? session.getCleanCodeScore() : 80)
                .designPatternScore(session.getDesignPatternScore() != null ? session.getDesignPatternScore() : 80)
                .build();

        List<ReviewIssueDto> issueDtos = session.getIssues().stream().map(issue -> ReviewIssueDto.builder()
                .id(issue.getIssueId())
                .category(issue.getCategory())
                .severity(issue.getSeverity())
                .title(issue.getTitle())
                .description(issue.getDescription())
                .startLine(issue.getStartLine())
                .endLine(issue.getEndLine())
                .suggestedFix(issue.getSuggestedFix())
                .explanation(issue.getExplanation())
                .build()
        ).collect(Collectors.toList());

        return CodeReviewResponse.builder()
                .sessionId(session.getId())
                .providerUsed(session.getProviderUsed() != null ? session.getProviderUsed().name() : "OLLAMA")
                .summary(session.getSummary())
                .scores(scores)
                .issues(issueDtos)
                .reviewedAt(session.getCreatedAt())
                .build();
    }
}
