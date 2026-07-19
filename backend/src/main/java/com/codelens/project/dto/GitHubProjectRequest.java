package com.codelens.project.dto;

import lombok.Data;

@Data
public class GitHubProjectRequest {
    private String repoUrl;
    private String githubToken;
    private String provider;
}
