package com.codelens.ai.service;

import com.codelens.auth.model.AIProvider;
import com.codelens.auth.model.SystemConfig;
import com.codelens.auth.model.User;
import com.codelens.auth.service.SystemConfigService;
import com.codelens.review.dto.CodeReviewRequest;
import com.codelens.review.dto.CodeReviewResponse;
import com.codelens.review.dto.ExplainRequest;
import com.codelens.review.dto.FixRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AIGatewayService {

    private final Map<AIProvider, AIService> serviceMap;
    private final SystemConfigService systemConfigService;

    public AIGatewayService(List<AIService> services, SystemConfigService systemConfigService) {
        this.serviceMap = services.stream()
                .collect(Collectors.toMap(AIService::getProvider, Function.identity()));
        this.systemConfigService = systemConfigService;
    }

    public CodeReviewResponse runReview(CodeReviewRequest request, User user) {
        AIProvider targetProvider = resolveProvider(request.getProviderOverride(), user);
        AIService service = serviceMap.getOrDefault(targetProvider, serviceMap.get(AIProvider.OLLAMA));
        String credential = resolveCredential(targetProvider, user);

        log.info("Running code review using provider {} for user {}", targetProvider, user != null ? user.getUsername() : "anonymous");
        return service.reviewCode(request.getCode(), request.getLanguage(), credential);
    }

    public String runExplain(ExplainRequest request, User user) {
        AIProvider targetProvider = user != null && user.getAiProvider() != null ? user.getAiProvider() : AIProvider.OLLAMA;
        AIService service = serviceMap.getOrDefault(targetProvider, serviceMap.get(AIProvider.OLLAMA));
        String credential = resolveCredential(targetProvider, user);

        return service.explainIssue(request, credential);
    }

    public String runFix(FixRequest request, User user) {
        AIProvider targetProvider = user != null && user.getAiProvider() != null ? user.getAiProvider() : AIProvider.OLLAMA;
        AIService service = serviceMap.getOrDefault(targetProvider, serviceMap.get(AIProvider.OLLAMA));
        String credential = resolveCredential(targetProvider, user);

        return service.generateFix(request, credential);
    }

    public String runTestCases(CodeReviewRequest request, User user) {
        AIProvider targetProvider = resolveProvider(request.getProviderOverride(), user);
        AIService service = serviceMap.getOrDefault(targetProvider, serviceMap.get(AIProvider.OLLAMA));
        String credential = resolveCredential(targetProvider, user);

        return service.generateTestCases(request.getCode(), request.getLanguage(), credential);
    }

    public String runDocumentation(CodeReviewRequest request, User user) {
        AIProvider targetProvider = resolveProvider(request.getProviderOverride(), user);
        AIService service = serviceMap.getOrDefault(targetProvider, serviceMap.get(AIProvider.OLLAMA));
        String credential = resolveCredential(targetProvider, user);

        return service.generateDocumentation(request.getCode(), request.getLanguage(), credential);
    }

    private AIProvider resolveProvider(String overrideStr, User user) {
        if (overrideStr != null && !overrideStr.isBlank()) {
            try {
                return AIProvider.valueOf(overrideStr.toUpperCase());
            } catch (Exception ignored) {}
        }
        if (user != null && user.getAiProvider() != null) {
            return user.getAiProvider();
        }
        return AIProvider.OLLAMA;
    }

    private String resolveCredential(AIProvider provider, User user) {
        if (provider == AIProvider.OLLAMA) {
            return systemConfigService.getOllamaUrl();
        }

        // Check user personal custom API key first
        if (user != null && user.getAiApiKey() != null && !user.getAiApiKey().isBlank()) {
            return user.getAiApiKey();
        }

        // Fallback to system-wide Admin configured key
        return systemConfigService.getKeyForProvider(provider);
    }
}
