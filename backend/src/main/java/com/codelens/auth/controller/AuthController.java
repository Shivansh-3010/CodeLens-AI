package com.codelens.auth.controller;

import com.codelens.auth.dto.*;
import com.codelens.auth.model.User;
import com.codelens.auth.service.AuthService;
import com.codelens.auth.service.SystemConfigService;
import com.codelens.common.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final SystemConfigService systemConfigService;

    @PostMapping("/auth/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(ApiResponse.success(response, "User registered successfully"));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success(response, "Login successful"));
    }

    @GetMapping("/auth/me")
    public ResponseEntity<ApiResponse<AuthResponse>> getProfile(@AuthenticationPrincipal User user) {
        AuthResponse response = authService.getProfile(user);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/auth/settings")
    public ResponseEntity<ApiResponse<AuthResponse>> updateSettings(
            @AuthenticationPrincipal User user,
            @RequestBody UpdateSettingsRequest request
    ) {
        AuthResponse response = authService.updateSettings(user, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Settings updated successfully"));
    }

    @GetMapping("/admin/system-keys")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SystemKeysConfigDto>> getSystemKeys() {
        return ResponseEntity.ok(ApiResponse.success(systemConfigService.getSystemKeys()));
    }

    @PutMapping("/admin/system-keys")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SystemKeysConfigDto>> updateSystemKeys(@RequestBody SystemKeysConfigDto request) {
        SystemKeysConfigDto response = systemConfigService.updateSystemKeys(request);
        return ResponseEntity.ok(ApiResponse.success(response, "System API keys updated successfully"));
    }
}
