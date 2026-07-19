import React from 'react';
import { useReviewStore } from '../../store/reviewStore';
import { type ReviewIssueDto } from '../../api/review';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface IssueListProps {
  onSelectIssue: (issue: ReviewIssueDto) => void;
}

export const IssueList: React.FC<IssueListProps> = ({ onSelectIssue }) => {
  const { reviewResult } = useReviewStore();
  const issues = reviewResult?.issues || [];

  if (issues.length === 0) {
    return (
      <div className="h-28 border-t border-border bg-surface px-4 flex items-center justify-center text-secondary text-xs font-mono space-x-2">
        <CheckCircle2 className="w-4 h-4 text-status-success" />
        <span>No active review issues flagged. Click "Review Now" or enable Live Mode.</span>
      </div>
    );
  }

  return (
    <div className="h-36 border-t border-border bg-surface flex flex-col overflow-hidden select-none">
      <div className="px-3 py-1.5 border-b border-border bg-surface-elevated flex items-center justify-between text-[11px] font-mono text-secondary">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-3.5 h-3.5 text-status-warning" />
          <span className="font-bold text-primary">All Findings Table ({issues.length})</span>
        </div>
        <span>Click row to inspect or jump to line</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left font-mono text-xs border-collapse">
          <thead>
            <tr className="border-b border-border bg-background/50 text-secondary text-[10px] uppercase">
              <th className="py-1 px-3">Line</th>
              <th className="py-1 px-3">Severity</th>
              <th className="py-1 px-3">Category</th>
              <th className="py-1 px-3">Title</th>
              <th className="py-1 px-3">Suggested Fix</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((issue: ReviewIssueDto, index: number) => (
              <tr
                key={issue.id || index}
                onClick={() => onSelectIssue(issue)}
                className="border-b border-border/40 hover:bg-surface-elevated cursor-pointer transition-colors text-[11px]"
              >
                <td className="py-1.5 px-3 text-accent-blue font-bold">L{issue.startLine || 1}</td>
                <td className="py-1.5 px-3">
                  <span className={`px-1.5 py-0.5 rounded font-bold ${
                    issue.severity === 'CRITICAL' || issue.severity === 'HIGH'
                      ? 'bg-status-critical/15 text-status-critical'
                      : issue.severity === 'MEDIUM'
                      ? 'bg-status-warning/15 text-status-warning'
                      : 'bg-accent-blue/15 text-accent-blue'
                  }`}>
                    {issue.severity}
                  </span>
                </td>
                <td className="py-1.5 px-3 text-secondary">{issue.category}</td>
                <td className="py-1.5 px-3 text-primary font-medium truncate max-w-xs">{issue.title}</td>
                <td className="py-1.5 px-3 text-secondary truncate max-w-sm">
                  <code className="text-accent-blue">{issue.suggestedFix || '—'}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
