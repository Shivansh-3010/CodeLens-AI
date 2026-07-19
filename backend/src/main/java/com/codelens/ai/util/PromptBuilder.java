package com.codelens.ai.util;

import com.codelens.review.dto.ExplainRequest;
import com.codelens.review.dto.FixRequest;
import org.springframework.stereotype.Component;

@Component
public class PromptBuilder {

  public String buildReviewPrompt(String code, String language) {
    return String.format("""
        You are an expert Senior Software Engineer.

        Analyze the following %s code.

        Return ONLY one valid JSON object.

        Rules:
        - Do NOT use markdown.
        - Do NOT use triple backticks.
        - Do NOT write any text before or after the JSON.
        - Output must be valid RFC-8259 JSON.
        - Escape every quotation mark inside code properly for JSON.
        - Do NOT include comments.
        - Do NOT include trailing commas.

        Use exactly this schema:

        {
          "summary": "string",
          "scores": {
            "overallScore": 0,
            "securityScore": 0,
            "performanceScore": 0,
            "cleanCodeScore": 0,
            "designPatternScore": 0
          },
          "issues": [
            {
              "category": "BUG",
              "severity": "HIGH",
              "title": "string",
              "description": "string",
              "startLine": 0,
              "endLine": 0,
              "suggestedFix": "string",
              "explanation": "string"
            }
          ]
        }

        Code to review:

        %s
        """, language, code);
  }

  public String buildExplainPrompt(ExplainRequest request) {
    return String.format(
        """
            You are a helpful Senior Tech Lead mentoring a software engineer.
            Explain the following code review finding in detail:

            Language: %s
            Issue Category: %s (%s severity)
            Issue Title: %s
            Issue Description: %s
            Code Snippet (lines %d-%d):
            %s

            Developer's Question: %s

            Provide a clear, educational explanation with code examples if helpful. Keep your tone encouraging and professional.
            """,
        request.getLanguage(),
        request.getIssue() != null ? request.getIssue().getCategory() : "GENERAL",
        request.getIssue() != null ? request.getIssue().getSeverity() : "INFO",
        request.getIssue() != null ? request.getIssue().getTitle() : "Code check",
        request.getIssue() != null ? request.getIssue().getDescription() : "",
        request.getIssue() != null && request.getIssue().getStartLine() != null ? request.getIssue().getStartLine() : 1,
        request.getIssue() != null && request.getIssue().getEndLine() != null ? request.getIssue().getEndLine() : 1,
        request.getCode(),
        request.getUserQuestion() != null ? request.getUserQuestion()
            : "Why is this an issue and how does the fix work?");
  }

  public String buildFixPrompt(FixRequest request) {
    return String.format(
        """
            You are an expert developer. Provide a complete, drop-in replacement code snippet that fixes the reported issue.

            Language: %s
            Issue Title: %s
            Issue Description: %s
            Suggested Fix concept: %s

            Original Code:
            =======
            %s
            =======

            Return ONLY the complete fixed code. Do not include explanatory markdown around the code unless commented inside the code.
            """,
        request.getLanguage(),
        request.getIssue() != null ? request.getIssue().getTitle() : "Code fix",
        request.getIssue() != null ? request.getIssue().getDescription() : "",
        request.getIssue() != null ? request.getIssue().getSuggestedFix() : "",
        request.getCode());
  }
}
