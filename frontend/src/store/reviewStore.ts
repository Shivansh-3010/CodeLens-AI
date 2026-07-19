import { create } from 'zustand';
import { reviewApi, type CodeReviewResponse, type ReviewIssueDto, type CodeReviewRequest } from '../api/review';

interface ReviewState {
  currentCode: string;
  language: string;
  fileName: string;
  isReviewing: boolean;
  isLiveReviewEnabled: boolean;
  selectedProvider: string;
  reviewResult: CodeReviewResponse | null;
  selectedIssue: ReviewIssueDto | null;
  history: CodeReviewResponse[];
  error: string | null;

  // Actions
  setCode: (code: string) => void;
  setLanguage: (language: string) => void;
  setFileName: (fileName: string) => void;
  setIsLiveReviewEnabled: (enabled: boolean) => void;
  setSelectedProvider: (provider: string) => void;
  triggerReview: (overrideProvider?: string) => Promise<void>;
  selectIssue: (issue: ReviewIssueDto | null) => void;
  loadHistory: () => Promise<void>;
}

const DEFAULT_JAVA_CODE = `package com.codelens.example;

import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    // Bug & Security check demo
    public User getUserById(Long id) {
        // High Severity: Calling .get() without checking .isPresent()
        return repository.findById(id).get();
    }

    public void updateEmail(Long id, String rawEmail) {
        // SQL injection risk if repository uses direct string concatenation
        repository.updateUserEmailDirect(id, rawEmail);
    }
}`;

export const useReviewStore = create<ReviewState>((set, get) => ({
  currentCode: DEFAULT_JAVA_CODE,
  language: 'java',
  fileName: 'UserService.java',
  isReviewing: false,
  isLiveReviewEnabled: false,
  selectedProvider: 'OLLAMA',
  reviewResult: null,
  selectedIssue: null,
  history: [],
  error: null,

  setCode: (code) => set({ currentCode: code }),
  setLanguage: (language) => set({ language }),
  setFileName: (fileName) => set({ fileName }),
  setIsLiveReviewEnabled: (enabled) => set({ isLiveReviewEnabled: enabled }),
  setSelectedProvider: (provider) => set({ selectedProvider: provider }),

  triggerReview: async (overrideProvider) => {
    const { currentCode, language, fileName } = get();
    if (!currentCode.trim()) return;

    set({ isReviewing: true, error: null });
    try {
      const req: CodeReviewRequest = {
        code: currentCode,
        language,
        fileName,
        providerOverride: overrideProvider,
      };
      const res = await reviewApi.reviewSingleFile(req);
      if (res.success && res.data) {
        set({ reviewResult: res.data, isReviewing: false, selectedIssue: null });
        get().loadHistory();
      } else {
        throw new Error('Review failed to complete');
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to review code', isReviewing: false });
    }
  },

  selectIssue: (issue) => set({ selectedIssue: issue }),

  loadHistory: async () => {
    try {
      const res = await reviewApi.getHistory();
      if (res.success && res.data) {
        set({ history: res.data });
      }
    } catch (e) {
      console.error('Failed to load review history', e);
    }
  },
}));
