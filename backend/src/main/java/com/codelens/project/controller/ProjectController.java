package com.codelens.project.controller;

import com.codelens.auth.model.User;
import com.codelens.common.dto.ApiResponse;
import com.codelens.project.dto.ProjectUploadResponse;
import com.codelens.project.service.ProjectReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/project")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectReviewService projectReviewService;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<ProjectUploadResponse>> uploadAndReviewProject(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "provider", required = false) String provider,
            @AuthenticationPrincipal User user
    ) {
        ProjectUploadResponse response = projectReviewService.reviewProject(file, provider, user);
        return ResponseEntity.ok(ApiResponse.success(response, "Project review completed successfully"));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ProjectUploadResponse>>> getProjectHistory(@AuthenticationPrincipal User user) {
        List<ProjectUploadResponse> history = projectReviewService.getUserProjectHistory(user);
        return ResponseEntity.ok(ApiResponse.success(history));
    }
}
