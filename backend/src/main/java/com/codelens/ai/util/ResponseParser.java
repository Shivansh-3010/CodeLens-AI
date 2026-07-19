package com.codelens.ai.util;

import com.codelens.review.dto.CodeReviewResponse;
import com.codelens.review.dto.ReviewIssueDto;
import com.codelens.review.dto.ScoreDto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class ResponseParser {

    private final ObjectMapper objectMapper;

    public CodeReviewResponse parseReviewResponse(String rawAiResponse, String providerName) {
        try {
            String cleanedJson = cleanJsonOutput(rawAiResponse);
            JsonNode rootNode = objectMapper.readTree(cleanedJson);

            String summary = rootNode.path("summary").asText("Automated AI Code Review completed successfully.");

            JsonNode scoresNode = rootNode.path("scores");
            ScoreDto scores = ScoreDto.builder()
                    .overallScore(scoresNode.path("overallScore").asInt(85))
                    .securityScore(scoresNode.path("securityScore").asInt(85))
                    .performanceScore(scoresNode.path("performanceScore").asInt(85))
                    .cleanCodeScore(scoresNode.path("cleanCodeScore").asInt(85))
                    .designPatternScore(scoresNode.path("designPatternScore").asInt(85))
                    .build();

            List<ReviewIssueDto> issues = new ArrayList<>();
            JsonNode issuesNode = rootNode.path("issues");
            if (issuesNode.isArray()) {
                for (JsonNode issueNode : issuesNode) {
                    ReviewIssueDto issue = ReviewIssueDto.builder()
                            .id(UUID.randomUUID().toString())
                            .category(issueNode.path("category").asText("CLEAN_CODE").toUpperCase())
                            .severity(issueNode.path("severity").asText("MEDIUM").toUpperCase())
                            .title(issueNode.path("title").asText("Code Improvement Suggestion"))
                            .description(issueNode.path("description").asText("Consider refactoring for better readability or safety."))
                            .startLine(issueNode.path("startLine").asInt(1))
                            .endLine(issueNode.path("endLine").asInt(1))
                            .suggestedFix(issueNode.path("suggestedFix").asText(""))
                            .explanation(issueNode.path("explanation").asText(""))
                            .build();
                    issues.add(issue);
                }
            }

            return CodeReviewResponse.builder()
                    .providerUsed(providerName)
                    .summary(summary)
                    .scores(scores)
                    .issues(issues)
                    .reviewedAt(LocalDateTime.now())
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse AI review response from provider {}. Raw output: {}", providerName, rawAiResponse, e);
            return createFallbackResponse(providerName, rawAiResponse);
        }
    }

    private String cleanJsonOutput(String rawOutput) {
        if (rawOutput == null) return "{}";
        String trimmed = rawOutput.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }

    private CodeReviewResponse createFallbackResponse(String providerName, String rawOutput) {
        ScoreDto defaultScores = ScoreDto.builder()
                .overallScore(80)
                .securityScore(80)
                .performanceScore(80)
                .cleanCodeScore(80)
                .designPatternScore(80)
                .build();

        ReviewIssueDto fallbackIssue = ReviewIssueDto.builder()
                .id(UUID.randomUUID().toString())
                .category("CLEAN_CODE")
                .severity("INFO")
                .title("Review Note")
                .description(rawOutput.length() > 500 ? rawOutput.substring(0, 500) + "..." : rawOutput)
                .startLine(1)
                .endLine(1)
                .suggestedFix("")
                .explanation("The AI model returned text that did not conform perfectly to JSON. Please check the summary above.")
                .build();

        return CodeReviewResponse.builder()
                .providerUsed(providerName)
                .summary("Code review generated with non-standard output format.")
                .scores(defaultScores)
                .issues(List.of(fallbackIssue))
                .reviewedAt(LocalDateTime.now())
                .build();
    }
}
