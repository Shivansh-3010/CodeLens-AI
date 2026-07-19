import { apiClient } from './client';

export interface RecentActivityDto {
  id: number;
  title: string;
  type: 'SINGLE_FILE' | 'PROJECT';
  languageOrProvider: string;
  score: number;
  issueCount: number;
  timestamp: string;
}

export interface DashboardSummaryDto {
  totalReviewsCount: number;
  totalProjectsScanned: number;
  averageOverallScore: number;
  averageSecurityScore: number;
  averagePerformanceScore: number;
  averageCleanCodeScore: number;
  totalCriticalIssues: number;
  totalWarningIssues: number;
  totalInfoIssues: number;
  issuesByCategory: Record<string, number>;
  recentActivities: RecentActivityDto[];
}

export const dashboardApi = {
  getSummary: () =>
    apiClient.get<any, { success: boolean; data: DashboardSummaryDto }>('/dashboard/summary'),
};
