package com.codelens.project.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "project_file_findings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectFileFinding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_session_id")
    private ProjectReviewSession projectReviewSession;

    @Column(name = "file_path")
    private String filePath;

    @Column(name = "language")
    private String language;

    @Column(name = "issue_id")
    private String issueId;

    @Column(name = "category")
    private String category;

    @Column(name = "severity")
    private String severity;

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
