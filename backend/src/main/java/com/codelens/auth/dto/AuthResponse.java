package com.codelens.auth.dto;

import com.codelens.auth.model.AIProvider;
import com.codelens.auth.model.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private Role role;
    private AIProvider aiProvider;
    private boolean hasCustomApiKey;
    private String avatarUrl;
}
