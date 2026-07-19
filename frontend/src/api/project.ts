import { apiClient } from './client';
import { type ScoreDto, type ReviewIssueDto } from './review';

export interface ProjectFileReviewDto {
  filePath: string;
  language: string;
  scores: ScoreDto;
  issues: ReviewIssueDto[];
}

export interface ProjectUploadResponse {
  id: number;
  projectName: string;
  providerUsed: string;
  totalFilesScanned: number;
  totalIssuesFound: number;
  architectureSummary: string;
  dependencyAudit: string;
  overallScores: ScoreDto;
  fileReviews: ProjectFileReviewDto[];
  reviewedAt: string;
}

export const projectApi = {
  uploadProject: (formData: FormData) =>
    apiClient.post<any, { success: boolean; data: ProjectUploadResponse }>('/project/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  getHistory: () =>
    apiClient.get<any, { success: boolean; data: ProjectUploadResponse[] }>('/project/history'),

  scanGithubRepo: (repoUrl: string, githubToken: string, provider: string) =>
    apiClient.post<any, { success: boolean; data: ProjectUploadResponse }>('/project/github', { repoUrl, githubToken, provider }),
};
