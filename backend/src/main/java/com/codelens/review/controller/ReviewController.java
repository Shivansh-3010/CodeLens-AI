package com.codelens.review.controller;

import com.codelens.auth.model.User;
import com.codelens.common.dto.ApiResponse;
import com.codelens.review.dto.CodeReviewRequest;
import com.codelens.review.dto.CodeReviewResponse;
import com.codelens.review.dto.ExplainRequest;
import com.codelens.review.dto.FixRequest;
import com.codelens.review.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/review")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping("/single")
    public ResponseEntity<ApiResponse<CodeReviewResponse>> reviewSingleFile(
            @Valid @RequestBody CodeReviewRequest request,
            @AuthenticationPrincipal User user
    ) {
        CodeReviewResponse response = reviewService.reviewCode(request, user);
        return ResponseEntity.ok(ApiResponse.success(response, "Code review completed"));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<CodeReviewResponse>>> getHistory(@AuthenticationPrincipal User user) {
        List<CodeReviewResponse> history = reviewService.getUserHistory(user);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @PostMapping("/explain")
    public ResponseEntity<ApiResponse<String>> explainIssue(
            @Valid @RequestBody ExplainRequest request,
            @AuthenticationPrincipal User user
    ) {
        String explanation = reviewService.explainIssue(request, user);
        return ResponseEntity.ok(ApiResponse.success(explanation, "Explanation generated"));
    }

    @PostMapping("/fix")
    public ResponseEntity<ApiResponse<String>> generateFix(
            @Valid @RequestBody FixRequest request,
            @AuthenticationPrincipal User user
    ) {
        String fixCode = reviewService.generateFix(request, user);
        return ResponseEntity.ok(ApiResponse.success(fixCode, "Fix generated"));
    }

    @PostMapping("/test-cases")
    public ResponseEntity<ApiResponse<String>> generateTestCases(
            @Valid @RequestBody CodeReviewRequest request,
            @AuthenticationPrincipal User user
    ) {
        String testSuite = reviewService.generateTestCases(request, user);
        return ResponseEntity.ok(ApiResponse.success(testSuite, "Unit test suite generated"));
    }

    @PostMapping("/documentation")
    public ResponseEntity<ApiResponse<String>> generateDocumentation(
            @Valid @RequestBody CodeReviewRequest request,
            @AuthenticationPrincipal User user
    ) {
        String docCode = reviewService.generateDocumentation(request, user);
        return ResponseEntity.ok(ApiResponse.success(docCode, "Documentation generated"));
    }
}
