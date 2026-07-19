package com.codelens.ai.util;

import com.codelens.review.dto.ExplainRequest;
import com.codelens.review.dto.FixRequest;
import org.springframework.stereotype.Component;

@Component
public class PromptBuilder {

    public String buildReviewPrompt(String code, String language) {
        return String.format(
            "You are an expert Senior Software Engineer.\n" +
            "\n" +
            "Analyze the following %s code.\n" +
            "\n" +
            "Return ONLY one valid JSON object.\n" +
            "\n" +
            "Rules:\n" +
            "- Do NOT use markdown.\n" +
            "- Do NOT use triple backticks.\n" +
            "- Do NOT write any text before or after the JSON.\n" +
            "- Output must be valid RFC-8259 JSON.\n" +
            "- Escape every quotation mark inside code properly for JSON.\n" +
            "- Do NOT include comments.\n" +
            "- Do NOT include trailing commas.\n" +
            "\n" +
            "Use exactly this schema:\n" +
            "\n" +
            "{\n" +
            "  \"summary\": \"string\",\n" +
            "  \"scores\": {\n" +
            "    \"overallScore\": 0,\n" +
            "    \"securityScore\": 0,\n" +
            "    \"performanceScore\": 0,\n" +
            "    \"cleanCodeScore\": 0,\n" +
            "    \"designPatternScore\": 0\n" +
            "  },\n" +
            "  \"issues\": [\n" +
            "    {\n" +
            "      \"category\": \"BUG\",\n" +
            "      \"severity\": \"HIGH\",\n" +
            "      \"title\": \"string\",\n" +
            "      \"description\": \"string\",\n" +
            "      \"startLine\": 0,\n" +
            "      \"endLine\": 0,\n" +
            "      \"suggestedFix\": \"string\",\n" +
            "      \"explanation\": \"string\"\n" +
            "    }\n" +
            "  ]\n" +
            "}\n" +
            "\n" +
            "Code to review:\n" +
            "\n" +
            "%s\n", language, code);
    }

    public String buildExplainPrompt(ExplainRequest request) {
        return String.format(
            "You are a helpful Senior Tech Lead mentoring a software engineer.\n" +
            "Explain the following code review finding in detail:\n" +
            "\n" +
            "Language: %s\n" +
            "Issue Category: %s (%s severity)\n" +
            "Issue Title: %s\n" +
            "Issue Description: %s\n" +
            "Code Snippet (lines %d-%d):\n" +
            "%s\n" +
            "\n" +
            "Developer's Question: %s\n" +
            "\n" +
            "Provide a clear, educational explanation with code examples if helpful. Keep your tone encouraging and professional.\n",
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
            "You are an expert developer. Provide a complete, drop-in replacement code snippet that fixes the reported issue.\n" +
            "\n" +
            "Language: %s\n" +
            "Issue Title: %s\n" +
            "Issue Description: %s\n" +
            "Suggested Fix concept: %s\n" +
            "\n" +
            "Original Code:\n" +
            "=======\n" +
            "%s\n" +
            "=======\n" +
            "\n" +
            "Return ONLY the complete fixed code. Do not include explanatory markdown around the code unless commented inside the code.\n",
            request.getLanguage(),
            request.getIssue() != null ? request.getIssue().getTitle() : "Code fix",
            request.getIssue() != null ? request.getIssue().getDescription() : "",
            request.getIssue() != null ? request.getIssue().getSuggestedFix() : "",
            request.getCode());
    }
}
