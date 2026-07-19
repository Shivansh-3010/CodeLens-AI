package com.codelens.review.model;

import com.codelens.auth.model.AIProvider;
import com.codelens.auth.model.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "review_sessions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "language")
    private String language;

    @Lob
    @Column(name = "original_code", columnDefinition = "TEXT")
    private String originalCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "provider_used")
    private AIProvider providerUsed;

    @Lob
    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;

    @Column(name = "overall_score")
    private Integer overallScore;

    @Column(name = "security_score")
    private Integer securityScore;

    @Column(name = "performance_score")
    private Integer performanceScore;

    @Column(name = "clean_code_score")
    private Integer cleanCodeScore;

    @Column(name = "design_pattern_score")
    private Integer designPatternScore;

    @OneToMany(mappedBy = "reviewSession", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ReviewIssue> issues = new ArrayList<>();

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
