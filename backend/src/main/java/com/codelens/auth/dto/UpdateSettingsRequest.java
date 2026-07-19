package com.codelens.auth.dto;

import com.codelens.auth.model.AIProvider;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSettingsRequest {

    private String fullName;
    private AIProvider aiProvider;
    private String aiApiKey;
    private String avatarUrl;
}
