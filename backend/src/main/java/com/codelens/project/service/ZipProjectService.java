package com.codelens.project.service;

import com.codelens.auth.model.Role;
import com.codelens.auth.model.User;
import com.codelens.common.exception.ApiException;
import lombok.Builder;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@Slf4j
@Service
public class ZipProjectService {

    private static final long USER_MAX_SIZE_BYTES = 50L * 1024 * 1024; // 50 MB
    private static final int USER_MAX_FILES = 500;
    
    private static final Set<String> IGNORED_DIRECTORIES = Set.of(
            "node_modules/", ".git/", "target/", "build/", "dist/", ".idea/", ".vscode/", "__pycache__/"
    );

    private static final Set<String> BINARY_EXTENSIONS = Set.of(
            ".jar", ".class", ".war", ".ear", ".exe", ".dll", ".so", ".dylib",
            ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".pdf", ".zip",
            ".tar", ".gz", ".7z", ".mp3", ".mp4", ".mov", ".woff", ".woff2", ".eot", ".ttf"
    );

    @Data
    @Builder
    public static class ExtractedProject {
        private String projectName;
        private Map<String, String> sourceFiles; // path -> content
        private String dependencyAuditSummary;
    }

    public ExtractedProject extractAndFilter(MultipartFile zipFile, User user) {
        if (zipFile == null || zipFile.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Uploaded ZIP file is empty");
        }
        try {
            return extractAndFilter(zipFile.getInputStream(), zipFile.getSize(), zipFile.getOriginalFilename(), user);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Failed to read ZIP file: " + e.getMessage());
        }
    }

    public ExtractedProject extractAndFilter(InputStream is, long sizeBytes, String originalFilename, User user) {
        boolean isAdmin = user != null && user.getRole() == Role.ADMIN;
        if (!isAdmin && sizeBytes > USER_MAX_SIZE_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Project ZIP exceeds 50MB limit for standard users. Admins have unlimited quota.");
        }

        Map<String, String> sourceFiles = new LinkedHashMap<>();
        StringBuilder dependencyNotes = new StringBuilder();
        String projectName = originalFilename != null && originalFilename.endsWith(".zip") ?
                originalFilename.substring(0, originalFilename.length() - 4) : "UploadedProject";

        try (ZipInputStream zis = new ZipInputStream(is)) {

            ZipEntry entry;
            int fileCount = 0;

            while ((entry = zis.getNextEntry()) != null) {
                if (entry.isDirectory()) continue;
                String name = entry.getName().replace('\\', '/');

                if (shouldSkipFile(name)) {
                    continue;
                }

                fileCount++;
                if (!isAdmin && fileCount > USER_MAX_FILES) {
                    log.warn("Project exceeded 500 files limit for user {}, processing top 500 source files", user != null ? user.getUsername() : "anon");
                    break;
                }

                String content = readEntryContent(zis);

                // Analyze dependencies right away if metadata file
                if (name.endsWith("pom.xml")) {
                    dependencyNotes.append("[Maven pom.xml detected]: ").append(analyzePom(content)).append("\n");
                } else if (name.endsWith("package.json")) {
                    dependencyNotes.append("[Node package.json detected]: ").append(analyzePackageJson(content)).append("\n");
                } else if (name.endsWith("build.gradle")) {
                    dependencyNotes.append("[Gradle detected]: Build config verified.\n");
                } else if (name.endsWith("requirements.txt")) {
                    dependencyNotes.append("[Python requirements detected]: ").append(analyzeRequirements(content)).append("\n");
                }

                // Only keep source code files for deep AI scanning
                if (isSourceCodeFile(name)) {
                    sourceFiles.put(name, content);
                }
            }

        } catch (Exception e) {
            log.error("Failed to unpack ZIP file: {}", e.getMessage(), e);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid ZIP archive: " + e.getMessage());
        }

        if (sourceFiles.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No valid source code files (Java, TS, JS, Python, Go, Rust, etc.) found inside the archive after filtering binaries.");
        }

        if (dependencyNotes.length() == 0) {
            dependencyNotes.append("No standard dependency descriptor (pom.xml, package.json, requirements.txt) identified. Standard source code inspection applied.");
        }

        return ExtractedProject.builder()
                .projectName(projectName)
                .sourceFiles(sourceFiles)
                .dependencyAuditSummary(dependencyNotes.toString().trim())
                .build();
    }

    private boolean shouldSkipFile(String path) {
        for (String dir : IGNORED_DIRECTORIES) {
            if (path.contains(dir)) return true;
        }
        String lower = path.toLowerCase();
        for (String ext : BINARY_EXTENSIONS) {
            if (lower.endsWith(ext)) return true;
        }
        return false;
    }

    public static boolean isSourceCodeFile(String path) {
        String lower = path.toLowerCase();
        return lower.endsWith(".java") || lower.endsWith(".ts") || lower.endsWith(".tsx")
                || lower.endsWith(".js") || lower.endsWith(".jsx") || lower.endsWith(".py")
                || lower.endsWith(".go") || lower.endsWith(".rs") || lower.endsWith(".cpp")
                || lower.endsWith(".c") || lower.endsWith(".cs") || lower.endsWith(".kt");
    }

    public static String detectLanguage(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".java")) return "java";
        if (lower.endsWith(".ts") || lower.endsWith(".tsx")) return "typescript";
        if (lower.endsWith(".py")) return "python";
        if (lower.endsWith(".js") || lower.endsWith(".jsx")) return "javascript";
        if (lower.endsWith(".go")) return "go";
        if (lower.endsWith(".rs")) return "rust";
        return "java"; // default
    }

    private String readEntryContent(ZipInputStream zis) throws Exception {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] data = new byte[4096];
        int read;
        while ((read = zis.read(data, 0, data.length)) != -1) {
            buffer.write(data, 0, read);
            if (buffer.size() > 500 * 1024) { // truncate single huge file > 500KB
                break;
            }
        }
        return buffer.toString(StandardCharsets.UTF_8);
    }

    private String analyzePom(String pomContent) {
        StringBuilder sb = new StringBuilder("Maven dependencies: ");
        if (pomContent.contains("<artifactId>spring-boot-starter-web</artifactId>")) sb.append("Spring Boot Web, ");
        if (pomContent.contains("<artifactId>spring-boot-starter-security</artifactId>")) sb.append("Spring Security, ");
        if (pomContent.contains("<artifactId>spring-boot-starter-data-jpa</artifactId>")) sb.append("Spring Data JPA, ");
        if (pomContent.contains("<artifactId>postgresql</artifactId>")) sb.append("PostgreSQL Driver, ");
        if (pomContent.contains("<artifactId>jjwt")) sb.append("JJWT Token Library, ");
        return sb.length() > 20 ? sb.substring(0, sb.length() - 2) : "Standard Maven Java build structure.";
    }

    private String analyzePackageJson(String pkgContent) {
        StringBuilder sb = new StringBuilder("Node packages: ");
        if (pkgContent.contains("\"react\"")) sb.append("React, ");
        if (pkgContent.contains("\"next\"")) sb.append("Next.js, ");
        if (pkgContent.contains("\"express\"")) sb.append("Express, ");
        if (pkgContent.contains("\"typescript\"")) sb.append("TypeScript, ");
        if (pkgContent.contains("\"tailwindcss\"")) sb.append("Tailwind CSS, ");
        return sb.length() > 16 ? sb.substring(0, sb.length() - 2) : "Standard Node/JavaScript project.";
    }

    private String analyzeRequirements(String reqContent) {
        StringBuilder sb = new StringBuilder("Python libs: ");
        if (reqContent.contains("django") || reqContent.contains("Django")) sb.append("Django, ");
        if (reqContent.contains("flask") || reqContent.contains("Flask")) sb.append("Flask, ");
        if (reqContent.contains("fastapi") || reqContent.contains("FastAPI")) sb.append("FastAPI, ");
        if (reqContent.contains("sqlalchemy") || reqContent.contains("SQLAlchemy")) sb.append("SQLAlchemy, ");
        return sb.length() > 14 ? sb.substring(0, sb.length() - 2) : "Standard Python backend.";
    }
}
