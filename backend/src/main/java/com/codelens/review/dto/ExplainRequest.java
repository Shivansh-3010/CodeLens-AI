package com.codelens.review.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExplainRequest {
    private String code;
    private String language;
    private ReviewIssueDto issue;
    private String userQuestion;
}
