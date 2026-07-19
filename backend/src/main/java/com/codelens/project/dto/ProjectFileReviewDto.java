package com.codelens.project.dto;

import com.codelens.review.dto.ReviewIssueDto;
import com.codelens.review.dto.ScoreDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectFileReviewDto {
    private String filePath;
    private String language;
    private ScoreDto scores;
    private List<ReviewIssueDto> issues;
}
