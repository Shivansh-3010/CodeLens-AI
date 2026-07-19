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
public class GeminiService implements AIService {

    private final PromptBuilder promptBuilder;
    private final ResponseParser responseParser;
    private final RestTemplate restTemplate = new RestTemplate();

    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash:generateContent?key=";

    @Override
    public AIProvider getProvider() {
        return AIProvider.GEMINI;
    }

    @Override
    public CodeReviewResponse reviewCode(String code, String language, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Google Gemini API Key is missing.");
        }
        String prompt = promptBuilder.buildReviewPrompt(code, language);
        String responseText = callGeminiApi(apiKey, prompt, true);
        return responseParser.parseReviewResponse(responseText, AIProvider.GEMINI.name());
    }

    @Override
    public String explainIssue(ExplainRequest request, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Google Gemini API Key is missing.");
        }
        String prompt = promptBuilder.buildExplainPrompt(request);
        return callGeminiApi(apiKey, prompt, false);
    }

    @Override
    public String generateFix(FixRequest request, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Google Gemini API Key is missing.");
        }
        String prompt = promptBuilder.buildFixPrompt(request);
        return callGeminiApi(apiKey, prompt, false);
    }

    private String callGeminiApi(String apiKey, String prompt, boolean jsonMode) {
        String url = GEMINI_API_URL + apiKey.trim();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> part = Map.of("text", prompt);
        Map<String, Object> content = Map.of("parts", List.of(part));
        
        Map<String, Object> generationConfig = jsonMode ?
                Map.of("temperature", 0.2, "responseMimeType", "application/json") :
                Map.of("temperature", 0.3);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(content),
                "generationConfig", generationConfig
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map<String, Object> contentMap = (Map<String, Object>) candidates.get(0).get("content");
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) contentMap.get("parts");
                    if (parts != null && !parts.isEmpty()) {
                        return parts.get(0).get("text").toString();
                    }
                }
            }
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Gemini returned empty response");
        } catch (Exception e) {
            log.error("Gemini API call failed: {}", e.getMessage());
            if (e instanceof ApiException) throw (ApiException) e;
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Gemini API call failed: " + e.getMessage());
        }
    }
}
