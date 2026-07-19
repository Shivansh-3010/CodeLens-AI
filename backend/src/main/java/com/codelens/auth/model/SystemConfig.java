package com.codelens.auth.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "system_config")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemConfig {

    @Id
    private String configKey; // e.g. "OPENAI_KEY", "GEMINI_KEY", "CLAUDE_KEY", "OLLAMA_URL"

    @Column(length = 2000)
    private String configValue;
}
