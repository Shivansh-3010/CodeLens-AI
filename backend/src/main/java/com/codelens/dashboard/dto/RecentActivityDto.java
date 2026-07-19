package com.codelens.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentActivityDto {
    private Long id;
    private String title;
    private String type; // "SINGLE_FILE" or "PROJECT"
    private String languageOrProvider;
    private int score;
    private int issueCount;
    private LocalDateTime timestamp;
}
