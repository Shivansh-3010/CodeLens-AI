package com.codelens.review.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "review_issues")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewIssue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "review_session_id")
    private ReviewSession reviewSession;

    @Column(name = "issue_id")
    private String issueId;

    @Column(name = "category")
    private String category; // BUG, SECURITY, PERFORMANCE, CLEAN_CODE, DESIGN_PATTERN, ARCHITECTURE

    @Column(name = "severity")
    private String severity; // CRITICAL, HIGH, MEDIUM, LOW, INFO

    @Column(name = "title")
    private String title;

    @Lob
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "start_line")
    private Integer startLine;

    @Column(name = "end_line")
    private Integer endLine;

    @Lob
    @Column(name = "suggested_fix", columnDefinition = "TEXT")
    private String suggestedFix;

    @Lob
    @Column(name = "explanation", columnDefinition = "TEXT")
    private String explanation;
}
