package com.codelens.auth.service;

import com.codelens.auth.model.Role;
import com.codelens.auth.model.User;
import com.codelens.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrap implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${codelens.bootstrap.admin.enabled:false}")
    private boolean adminEnabled;

    @Value("${codelens.bootstrap.admin.email:shivanshdeshwal55555@gmail.com}")
    private String adminEmail;

    @Value("${codelens.bootstrap.admin.username:Shivansh}")
    private String adminUsername;

    @Value("${codelens.bootstrap.admin.password:change_me}")
    private String adminPassword;

    @Override
    public void run(String... args) throws Exception {
        if (!adminEnabled) {
            log.info("Admin bootstrap is disabled.");
            return;
        }

        if (!userRepository.existsByRole(Role.ADMIN)) {
            log.info("No admin user found. Creating default admin user '{}'", adminUsername);
            User admin = User.builder()
                    .username(adminUsername)
                    .email(adminEmail)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .fullName("System Admin")
                    .role(Role.ADMIN)
                    .avatarUrl("https://api.dicebear.com/7.x/bottts/svg?seed=" + adminUsername)
                    .build();
            userRepository.save(admin);
            log.info("Admin user created successfully.");
        } else {
            log.info("Admin user already exists. Skipping bootstrap creation.");
        }
    }
}
