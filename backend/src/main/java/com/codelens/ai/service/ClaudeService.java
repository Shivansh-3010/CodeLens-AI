package com.codelens.ai.service;

import com.codelens.ai.util.PromptBuilder;
import com.codelens.ai.util.ResponseParser;
import com.codelens.auth.model.AIProvider;
import com.codelens.common.exception.ApiException;
import com.codelens.review.dto.CodeReviewResponse;
import com.codelens.review.dto.ExplainRequest;
import com.codelens.review.dto.FixRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ClaudeService implements AIService {

    private final PromptBuilder promptBuilder;
    private final ResponseParser responseParser;
    private final RestTemplate restTemplate = new RestTemplate();

    private static final String CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
    private static final String DEFAULT_MODEL = "claude-3-5-sonnet-20241022";

    @Override
    public AIProvider getProvider() {
        return AIProvider.CLAUDE;
    }

    @Override
    public CodeReviewResponse reviewCode(String code, String language, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Anthropic Claude API Key is missing.");
        }
        String prompt = promptBuilder.buildReviewPrompt(code, language);
        String responseText = callClaudeApi(apiKey, prompt);
        return responseParser.parseReviewResponse(responseText, AIProvider.CLAUDE.name());
    }

    @Override
    public String explainIssue(ExplainRequest request, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Anthropic Claude API Key is missing.");
        }
        String prompt = promptBuilder.buildExplainPrompt(request);
        return callClaudeApi(apiKey, prompt);
    }

    @Override
    public String generateFix(FixRequest request, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Anthropic Claude API Key is missing.");
        }
        String prompt = promptBuilder.buildFixPrompt(request);
        return callClaudeApi(apiKey, prompt);
    }

    private String callClaudeApi(String apiKey, String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-api-key", apiKey.trim());
        headers.set("anthropic-version", "2023-06-01");

        Map<String, Object> message = Map.of("role", "user", "content", prompt);
        Map<String, Object> requestBody = Map.of(
                "model", DEFAULT_MODEL,
                "max_tokens", 4096,
                "messages", List.of(message),
                "temperature", 0.2
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(CLAUDE_API_URL, entity, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> contentList = (List<Map<String, Object>>) response.getBody().get("content");
                if (contentList != null && !contentList.isEmpty()) {
                    return contentList.get(0).get("text").toString();
                }
            }
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Claude returned empty response");
        } catch (Exception e) {
            log.error("Claude API call failed: {}", e.getMessage());
            if (e instanceof ApiException) throw (ApiException) e;
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Claude API call failed: " + e.getMessage());
        }
    }
}
