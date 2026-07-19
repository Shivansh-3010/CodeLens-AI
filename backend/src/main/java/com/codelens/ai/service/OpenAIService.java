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
public class OpenAIService implements AIService {

    private final PromptBuilder promptBuilder;
    private final ResponseParser responseParser;
    private final RestTemplate restTemplate = new RestTemplate();

    private static final String OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
    private static final String DEFAULT_MODEL = "gpt-4o";

    @Override
    public AIProvider getProvider() {
        return AIProvider.OPENAI;
    }

    @Override
    public CodeReviewResponse reviewCode(String code, String language, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OpenAI API Key is missing. Please add one in Admin settings or personal settings.");
        }
        String prompt = promptBuilder.buildReviewPrompt(code, language);
        String responseText = callOpenAiApi(apiKey, prompt, true);
        return responseParser.parseReviewResponse(responseText, AIProvider.OPENAI.name());
    }

    @Override
    public String explainIssue(ExplainRequest request, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OpenAI API Key is missing.");
        }
        String prompt = promptBuilder.buildExplainPrompt(request);
        return callOpenAiApi(apiKey, prompt, false);
    }

    @Override
    public String generateFix(FixRequest request, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OpenAI API Key is missing.");
        }
        String prompt = promptBuilder.buildFixPrompt(request);
        return callOpenAiApi(apiKey, prompt, false);
    }

    private String callOpenAiApi(String apiKey, String prompt, boolean jsonMode) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey.trim());

        Map<String, Object> message = Map.of("role", "user", "content", prompt);
        Map<String, Object> requestBody = jsonMode ?
                Map.of(
                        "model", DEFAULT_MODEL,
                        "messages", List.of(message),
                        "temperature", 0.2,
                        "response_format", Map.of("type", "json_object")
                ) :
                Map.of(
                        "model", DEFAULT_MODEL,
                        "messages", List.of(message),
                        "temperature", 0.3
                );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(OPENAI_API_URL, entity, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> messageMap = (Map<String, Object>) choices.get(0).get("message");
                    return messageMap.get("content").toString();
                }
            }
            throw new ApiException(HttpStatus.BAD_GATEWAY, "OpenAI returned empty response");
        } catch (Exception e) {
            log.error("OpenAI API call failed: {}", e.getMessage());
            if (e instanceof ApiException) throw (ApiException) e;
            throw new ApiException(HttpStatus.BAD_GATEWAY, "OpenAI API call failed: " + e.getMessage());
        }
    }
}
