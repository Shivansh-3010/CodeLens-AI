package com.codelens.review.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CodeReviewRequest {
    @NotBlank(message = "Code content cannot be empty")
    private String code;

    @NotBlank(message = "Language must be specified (e.g. java, typescript, python)")
    private String language;

    private String fileName;

    private String providerOverride; // OPENAI, GEMINI, CLAUDE, OLLAMA
}
