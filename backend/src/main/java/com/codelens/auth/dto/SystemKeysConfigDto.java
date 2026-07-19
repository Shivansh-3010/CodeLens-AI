package com.codelens.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemKeysConfigDto {

    private String openaiKey;
    private String geminiKey;
    private String claudeKey;
    private String ollamaUrl;
}
