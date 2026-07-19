import React, { useState } from 'react';
import { useReviewStore } from '../../store/reviewStore';
import { type ReviewIssueDto } from '../../api/review';
import { ScoreCard } from './ScoreCard';
import { IssueCard } from './IssueCard';
import { Sparkles, AlertCircle, Cpu, CheckCircle } from 'lucide-react';

interface ReviewPanelProps {
  onExplain: (issue: ReviewIssueDto) => void;
  onFix: (issue: ReviewIssueDto) => void;
}

export const ReviewPanel: React.FC<ReviewPanelProps> = ({ onExplain, onFix }) => {
  const { reviewResult, isReviewing, error } = useReviewStore();
  const [activeTab, setActiveTab] = useState<'issues' | 'summary'>('issues');

  if (isReviewing) {
    return (
      <div className="w-80 bg-surface flex flex-col items-center justify-center p-6 text-center space-y-4 border-l border-border select-none">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
          <Sparkles className="w-5 h-5 text-accent-purple absolute top-3.5 left-3.5 animate-pulse" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold font-mono text-primary">Senior AI Engineer Reviewing...</h4>
          <p className="text-xs text-secondary leading-relaxed">
            Inspecting AST, control flows, SQL safety, and design patterns.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-80 bg-surface flex flex-col p-4 space-y-3 border-l border-border">
        <div className="p-3 rounded bg-status-critical/10 border border-status-critical/30 text-status-critical text-xs flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">Code Review Error</div>
            <div className="text-[11px] leading-relaxed">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  if (!reviewResult) {
    return (
      <div className="w-80 bg-surface flex flex-col items-center justify-center p-6 text-center space-y-3 border-l border-border text-secondary select-none">
        <Cpu className="w-10 h-10 text-border" />
        <h4 className="text-xs font-bold font-mono text-primary">No Active Review</h4>
        <p className="text-[11px] leading-relaxed">
          Write or paste code on the left, then click <strong className="text-accent-blue">Review Now</strong> to trigger multi-dimensional AI analysis.
        </p>
      </div>
    );
  }

  const issues = reviewResult.issues || [];

  return (
    <div className="w-80 bg-surface flex flex-col h-full border-l border-border overflow-hidden select-none">
      {/* Header */}
      <div className="p-3 border-b border-border flex items-center justify-between bg-surface-elevated">
        <div className="flex items-center space-x-1.5 text-xs font-bold font-mono tracking-wider uppercase text-primary">
          <span>AI Review Findings</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded font-normal bg-accent-blue/10 text-accent-blue border border-accent-blue/20">
            {reviewResult.providerUsed}
          </span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
          issues.length > 0 ? 'bg-status-critical/10 text-status-critical border-status-critical/20' : 'bg-status-success/10 text-status-success border-status-success/20'
        }`}>
          {issues.length} {issues.length === 1 ? 'Issue' : 'Issues'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-background/50 text-xs font-medium">
        <button
          onClick={() => setActiveTab('issues')}
          className={`flex-1 py-2 text-center transition-colors border-b-2 ${
            activeTab === 'issues'
              ? 'border-accent-blue text-primary bg-surface font-semibold'
              : 'border-transparent text-secondary hover:text-primary'
          }`}
        >
          Issues List ({issues.length})
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex-1 py-2 text-center transition-colors border-b-2 ${
            activeTab === 'summary'
              ? 'border-accent-blue text-primary bg-surface font-semibold'
              : 'border-transparent text-secondary hover:text-primary'
          }`}
        >
          Summary & Architect Note
        </button>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {activeTab === 'issues' ? (
          issues.length > 0 ? (
            issues.map((issue, idx) => (
              <IssueCard
                key={issue.id || idx}
                issue={issue}
                onExplain={onExplain}
                onFix={onFix}
              />
            ))
          ) : (
            <div className="p-6 text-center space-y-2 bg-surface-elevated rounded border border-border">
              <CheckCircle className="w-8 h-8 text-status-success mx-auto" />
              <h5 className="text-xs font-bold text-primary">Zero Issues Found!</h5>
              <p className="text-[11px] text-secondary">
                Your code passed all security, performance, and clean code checks.
              </p>
            </div>
          )
        ) : (
          <div className="p-3 rounded bg-surface-elevated border border-border space-y-2 text-xs">
            <span className="font-bold font-mono text-accent-blue uppercase tracking-wider block text-[10px]">
              Executive Summary
            </span>
            <p className="text-secondary leading-relaxed font-sans">{reviewResult.summary}</p>
          </div>
        )}
      </div>

      {/* ScoreCard at bottom */}
      {reviewResult.scores && <ScoreCard scores={reviewResult.scores} />}
    </div>
  );
};
