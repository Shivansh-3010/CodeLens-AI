package com.codelens.auth.service;

import com.codelens.auth.dto.SystemKeysConfigDto;
import com.codelens.auth.model.SystemConfig;
import com.codelens.auth.repository.SystemConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SystemConfigService {

    private final SystemConfigRepository repository;

    @Value("${codelens.ai.system-keys.openai:}")
    private String propOpenaiKey;

    @Value("${codelens.ai.system-keys.gemini:}")
    private String propGeminiKey;

    @Value("${codelens.ai.system-keys.claude:}")
    private String propClaudeKey;

    @Value("${codelens.ai.system-keys.ollama-url:http://localhost:11434}")
    private String propOllamaUrl;

    public String getOpenAiKey() {
        return repository.findById("OPENAI_KEY").map(SystemConfig::getConfigValue).orElse(propOpenaiKey);
    }

    public String getGeminiKey() {
        return repository.findById("GEMINI_KEY").map(SystemConfig::getConfigValue).orElse(propGeminiKey);
    }

    public String getClaudeKey() {
        return repository.findById("CLAUDE_KEY").map(SystemConfig::getConfigValue).orElse(propClaudeKey);
    }

    public String getOllamaUrl() {
        return repository.findById("OLLAMA_URL").map(SystemConfig::getConfigValue).orElse(propOllamaUrl);
    }

    public String getKeyForProvider(com.codelens.auth.model.AIProvider provider) {
        if (provider == null) return getOllamaUrl();
        switch (provider) {
            case OPENAI: return getOpenAiKey();
            case GEMINI: return getGeminiKey();
            case CLAUDE: return getClaudeKey();
            case OLLAMA: default: return getOllamaUrl();
        }
    }

    public SystemKeysConfigDto getSystemKeys() {
        return SystemKeysConfigDto.builder()
                .openaiKey(maskKey(getOpenAiKey()))
                .geminiKey(maskKey(getGeminiKey()))
                .claudeKey(maskKey(getClaudeKey()))
                .ollamaUrl(getOllamaUrl())
                .build();
    }

    @Transactional
    public SystemKeysConfigDto updateSystemKeys(SystemKeysConfigDto dto) {
        if (dto.getOpenaiKey() != null && !dto.getOpenaiKey().contains("****")) {
            repository.save(new SystemConfig("OPENAI_KEY", dto.getOpenaiKey()));
        }
        if (dto.getGeminiKey() != null && !dto.getGeminiKey().contains("****")) {
            repository.save(new SystemConfig("GEMINI_KEY", dto.getGeminiKey()));
        }
        if (dto.getClaudeKey() != null && !dto.getClaudeKey().contains("****")) {
            repository.save(new SystemConfig("CLAUDE_KEY", dto.getClaudeKey()));
        }
        if (dto.getOllamaUrl() != null) {
            repository.save(new SystemConfig("OLLAMA_URL", dto.getOllamaUrl()));
        }
        return getSystemKeys();
    }

    private String maskKey(String key) {
        if (key == null || key.isBlank()) return "";
        if (key.length() <= 8) return "********";
        return key.substring(0, 4) + "********" + key.substring(key.length() - 4);
    }
}
