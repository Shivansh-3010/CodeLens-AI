package com.codelens.project.model;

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
@Table(name = "project_review_sessions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectReviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "project_name")
    private String projectName;

    @Enumerated(EnumType.STRING)
    @Column(name = "provider_used")
    private AIProvider providerUsed;

    @Column(name = "total_files_scanned")
    private Integer totalFilesScanned;

    @Column(name = "total_issues_found")
    private Integer totalIssuesFound;

    @Lob
    @Column(name = "architecture_summary", columnDefinition = "TEXT")
    private String architectureSummary;

    @Lob
    @Column(name = "dependency_audit", columnDefinition = "TEXT")
    private String dependencyAudit;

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

    @OneToMany(mappedBy = "projectReviewSession", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProjectFileFinding> fileFindings = new ArrayList<>();

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
