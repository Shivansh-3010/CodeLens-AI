package com.codelens.auth.service;

import com.codelens.auth.dto.*;
import com.codelens.auth.model.Role;
import com.codelens.auth.model.User;
import com.codelens.auth.repository.UserRepository;
import com.codelens.common.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final SystemConfigService systemConfigService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ApiException("Username is already taken", HttpStatus.CONFLICT);
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ApiException("Email is already registered", HttpStatus.CONFLICT);
        }

        Role role = userRepository.count() == 0 ? Role.ADMIN : Role.USER;

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName() != null ? request.getFullName() : request.getUsername())
                .role(role)
                .avatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=" + request.getUsername())
                .build();

        user = userRepository.save(user);
        String token = jwtService.generateToken(user);

        return mapToAuthResponse(user, token);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsernameOrEmail())
                .or(() -> userRepository.findByEmail(request.getUsernameOrEmail()))
                .orElseThrow(() -> new ApiException("Invalid username/email or password", HttpStatus.UNAUTHORIZED));

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), request.getPassword())
        );

        String token = jwtService.generateToken(user);
        return mapToAuthResponse(user, token);
    }

    public AuthResponse getProfile(User user) {
        return mapToAuthResponse(user, null);
    }

    @Transactional
    public AuthResponse updateSettings(User user, UpdateSettingsRequest request) {
        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName());
        }
        if (request.getAiProvider() != null) {
            user.setAiProvider(request.getAiProvider());
        }
        if (request.getAiApiKey() != null && !request.getAiApiKey().isBlank() && !request.getAiApiKey().contains("****")) {
            user.setAiApiKeyEnc(request.getAiApiKey()); // In production, apply AES symmetric encryption
        }
        if (request.getAvatarUrl() != null && !request.getAvatarUrl().isBlank()) {
            user.setAvatarUrl(request.getAvatarUrl());
        }
        user = userRepository.save(user);
        return mapToAuthResponse(user, null);
    }

    private AuthResponse mapToAuthResponse(User user, String token) {
        boolean hasKey = user.getAiApiKeyEnc() != null && !user.getAiApiKeyEnc().isBlank();
        return AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .aiProvider(user.getAiProvider())
                .hasCustomApiKey(hasKey)
                .avatarUrl(user.getAvatarUrl())
                .build();
    }
}
