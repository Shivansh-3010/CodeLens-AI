package com.codelens.review.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewIssueDto {
    private String id;
    private String category; // BUG, SECURITY, PERFORMANCE, CLEAN_CODE, DESIGN_PATTERN, ARCHITECTURE
    private String severity; // CRITICAL, HIGH, MEDIUM, LOW, INFO
    private String title;
    private String description;
    private Integer startLine;
    private Integer endLine;
    private String suggestedFix;
    private String explanation;
}
