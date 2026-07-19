import { apiClient } from './client';

export interface ScoreDto {
  overallScore: number;
  securityScore: number;
  performanceScore: number;
  cleanCodeScore: number;
  designPatternScore: number;
}

export interface ReviewIssueDto {
  id: string;
  category: 'BUG' | 'SECURITY' | 'PERFORMANCE' | 'CLEAN_CODE' | 'DESIGN_PATTERN' | 'ARCHITECTURE';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  description: string;
  startLine: number;
  endLine: number;
  suggestedFix?: string;
  explanation?: string;
}

export interface CodeReviewResponse {
  sessionId?: number;
  providerUsed: string;
  summary: string;
  scores: ScoreDto;
  issues: ReviewIssueDto[];
  reviewedAt?: string;
}

export interface CodeReviewRequest {
  code: string;
  language: string;
  fileName?: string;
  providerOverride?: string;
}

export interface ExplainRequest {
  code: string;
  language: string;
  issue: ReviewIssueDto;
  userQuestion?: string;
}

export interface FixRequest {
  code: string;
  language: string;
  issue: ReviewIssueDto;
}

export const reviewApi = {
  reviewSingleFile: (data: CodeReviewRequest) =>
    apiClient.post<any, { success: boolean; data: CodeReviewResponse }>('/review/single', data),

  getHistory: () =>
    apiClient.get<any, { success: boolean; data: CodeReviewResponse[] }>('/review/history'),

  explainIssue: (data: ExplainRequest) =>
    apiClient.post<any, { success: boolean; data: string }>('/review/explain', data),

  generateFix: (data: FixRequest) =>
    apiClient.post<any, { success: boolean; data: string }>('/review/fix', data),

  generateTestCases: (data: CodeReviewRequest) =>
    apiClient.post<any, { success: boolean; data: string }>('/review/test-cases', data),

  generateDocumentation: (data: CodeReviewRequest) =>
    apiClient.post<any, { success: boolean; data: string }>('/review/documentation', data),
};
