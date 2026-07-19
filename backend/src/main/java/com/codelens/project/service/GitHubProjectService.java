package com.codelens.project.service;

import com.codelens.auth.model.User;
import com.codelens.common.exception.ApiException;
import com.codelens.project.dto.ProjectUploadResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class GitHubProjectService {

    private final ZipProjectService zipProjectService;
    private final ProjectReviewService projectReviewService;
    private final RestTemplate restTemplate = new RestTemplate();

    public ProjectUploadResponse reviewGitHubRepo(String repoUrl, String token, String providerOverride, User user) {
        String[] ownerAndRepo = parseGitHubUrl(repoUrl);
        if (ownerAndRepo == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid GitHub repository URL.");
        }

        String owner = ownerAndRepo[0];
        String repo = ownerAndRepo[1];
        
        // Use the github API to download the default branch zipball
        String zipballUrl = String.format("https://api.github.com/repos/%s/%s/zipball", owner, repo);
        
        log.info("Fetching repository zipball from: {}", zipballUrl);

        HttpHeaders headers = new HttpHeaders();
        headers.set("Accept", "application/vnd.github.v3+json");
        if (token != null && !token.trim().isEmpty()) {
            headers.set("Authorization", "token " + token.trim());
        }

        HttpEntity<String> entity = new HttpEntity<>(headers);
        
        try {
            return downloadAndExtract(zipballUrl, headers, user, providerOverride, repo + ".zip", 0);
        } catch (Exception e) {
            log.error("GitHub fetch failed: {}", e.getMessage());
            throw new ApiException(HttpStatus.BAD_REQUEST, "Failed to access GitHub repository. If it is private, please provide a valid Personal Access Token.");
        }
    }

    private ProjectUploadResponse downloadAndExtract(String url, HttpHeaders headers, User user, String providerOverride, String fakeFilename, int redirectCount) {
        if (redirectCount > 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Too many redirects from GitHub.");
        }

        HttpEntity<String> entity = new HttpEntity<>(headers);
        ResponseEntity<org.springframework.core.io.Resource> response = restTemplate.exchange(url, HttpMethod.GET, entity, org.springframework.core.io.Resource.class);
        
        if (response.getStatusCode().is3xxRedirection()) {
            String redirectUrl = response.getHeaders().getLocation() != null ? response.getHeaders().getLocation().toString() : null;
            if (redirectUrl != null) {
                log.info("Following GitHub redirect to: {}", redirectUrl);
                return downloadAndExtract(redirectUrl, headers, user, providerOverride, fakeFilename, redirectCount + 1);
            }
        }
        
        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            try (InputStream is = response.getBody().getInputStream()) {
                long size = response.getBody().contentLength();
                if (size < 0) size = 100000; // Fake size if unknown, filter logic relies on size
                
                ZipProjectService.ExtractedProject project = zipProjectService.extractAndFilter(is, size, fakeFilename, user);
                return projectReviewService.reviewExtractedProject(project, providerOverride, user);
            } catch (Exception e) {
                throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Error reading GitHub zip stream: " + e.getMessage());
            }
        }
        
        throw new ApiException(HttpStatus.BAD_REQUEST, "Failed to fetch repository from GitHub. Status: " + response.getStatusCode());
    }

    private String[] parseGitHubUrl(String url) {
        // e.g., https://github.com/facebook/react or facebook/react
        String regex = "^(?:https?://github\\.com/)?([^/]+)/([^/\\.]+).*$";
        Pattern pattern = Pattern.compile(regex);
        Matcher matcher = pattern.matcher(url.trim());
        if (matcher.matches()) {
            return new String[]{matcher.group(1), matcher.group(2)};
        }
        return null;
    }
}
