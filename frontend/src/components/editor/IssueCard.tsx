import React from 'react';
import { type ReviewIssueDto } from '../../api/review';
import { Sparkles, HelpCircle } from 'lucide-react';

interface IssueCardProps {
  issue: ReviewIssueDto;
  onExplain: (issue: ReviewIssueDto) => void;
  onFix: (issue: ReviewIssueDto) => void;
}

export const IssueCard: React.FC<IssueCardProps> = ({ issue, onExplain, onFix }) => {
  const getSeverityBadge = (severity: string) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
      case 'HIGH':
        return 'bg-status-critical/20 text-status-critical border-status-critical/30';
      case 'MEDIUM':
      case 'WARNING':
        return 'bg-status-warning/20 text-status-warning border-status-warning/30';
      default:
        return 'bg-accent-blue/20 text-accent-blue border-accent-blue/30';
    }
  };

  return (
    <div className="bg-surface-elevated border border-border rounded p-3 space-y-2 hover:border-secondary/70 transition-all shadow-sm">
      <div className="flex items-center justify-between">
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold border ${getSeverityBadge(issue.severity)}`}>
          {issue.severity}
        </span>
        <span className="text-[10px] text-secondary font-mono">
          {issue.category} · Line {issue.startLine || 1}
        </span>
      </div>

      <h4 className="text-xs font-bold text-primary">{issue.title}</h4>
      <p className="text-[11px] text-secondary leading-normal">{issue.description}</p>

      {issue.suggestedFix && (
        <div className="bg-background rounded p-2 border border-border/80 font-mono text-[11px] text-accent-blue overflow-x-auto">
          <code>{issue.suggestedFix}</code>
        </div>
      )}

      <div className="flex space-x-2 pt-1 border-t border-border/60">
        <button
          onClick={() => onFix(issue)}
          className="flex-1 py-1 text-[11px] font-medium bg-accent-blue/15 text-accent-blue hover:bg-accent-blue/25 rounded border border-accent-blue/30 flex items-center justify-center space-x-1 transition-colors"
        >
          <Sparkles className="w-3 h-3" />
          <span>Auto Fix</span>
        </button>
        <button
          onClick={() => onExplain(issue)}
          className="flex-1 py-1 text-[11px] font-medium bg-surface hover:bg-border text-secondary hover:text-primary rounded border border-border flex items-center justify-center space-x-1 transition-colors"
        >
          <HelpCircle className="w-3 h-3" />
          <span>Explain</span>
        </button>
      </div>
    </div>
  );
};
