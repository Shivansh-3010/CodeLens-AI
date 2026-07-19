package com.codelens.review.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScoreDto {
    private int overallScore;
    private int securityScore;
    private int performanceScore;
    private int cleanCodeScore;
    private int designPatternScore;
}
