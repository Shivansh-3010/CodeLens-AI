package com.codelens.review.controller;

import com.codelens.auth.model.User;
import com.codelens.review.dto.CodeReviewRequest;
import com.codelens.review.dto.CodeReviewResponse;
import com.codelens.review.service.ReviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

@Slf4j
@Controller
@RequiredArgsConstructor
public class LiveReviewController {

    private final ReviewService reviewService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/live-review")
    public void processLiveReview(CodeReviewRequest request, Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            log.warn("Unauthenticated WebSocket message received");
            return;
        }

        User user = (User) authentication.getPrincipal();
        log.info("Received live review request from user: {}", user.getUsername());

        try {
            // Standard review for now. In a production app, we would use a specialized lightweight prompt.
            CodeReviewResponse response = reviewService.reviewCode(request, user);
            
            // Send back to the specific user's queue
            messagingTemplate.convertAndSendToUser(
                    user.getUsername(),
                    "/queue/review",
                    response
            );
        } catch (Exception e) {
            log.error("Error during live review: {}", e.getMessage());
        }
    }
}
