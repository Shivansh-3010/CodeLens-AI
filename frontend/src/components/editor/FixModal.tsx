import React, { useState, useEffect } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { type ReviewIssueDto, reviewApi } from '../../api/review';
import { useReviewStore } from '../../store/reviewStore';
import { X, Sparkles, Check, RefreshCw, AlertTriangle } from 'lucide-react';

interface FixModalProps {
  issue: ReviewIssueDto | null;
  onClose: () => void;
}

export const FixModal: React.FC<FixModalProps> = ({ issue, onClose }) => {
  const { currentCode, language, setCode } = useReviewStore();
  const [fixedCode, setFixedCode] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (issue) {
      generateAiFix();
    }
  }, [issue]);

  const generateAiFix = async () => {
    if (!issue) return;
    setLoading(true);
    setError(null);

    // If suggested fix already exists or we want deep fix
    try {
      const res = await reviewApi.generateFix({
        code: currentCode,
        language,
        issue,
      });

      if (res.success && res.data) {
        setFixedCode(res.data);
      } else if (issue.suggestedFix) {
        // Fallback to applying suggestedFix on lines if complete snippet wasn't returned
        setFixedCode(applyLocalFix(currentCode, issue));
      } else {
        setError('AI could not generate a valid replacement diff.');
      }
    } catch (err: any) {
      if (issue.suggestedFix) {
        setFixedCode(applyLocalFix(currentCode, issue));
      } else {
        setError(err.message || 'Failed to generate fix snippet');
      }
    } finally {
      setLoading(false);
    }
  };

  const applyLocalFix = (original: string, targetIssue: ReviewIssueDto): string => {
    const lines = original.split('\n');
    const start = (targetIssue.startLine || 1) - 1;
    const end = (targetIssue.endLine || start + 1) - 1;

    if (start >= 0 && start < lines.length && targetIssue.suggestedFix) {
      lines.splice(start, end - start + 1, `        // [AI Auto-Fixed] ${targetIssue.title}\n        ${targetIssue.suggestedFix}`);
      return lines.join('\n');
    }
    return original + `\n\n// AI Suggested Fix for ${targetIssue.title}:\n// ${targetIssue.suggestedFix}`;
  };

  const handleApplyFix = () => {
    if (fixedCode.trim()) {
      setCode(fixedCode);
      onClose();
    }
  };

  if (!issue) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-lg shadow-2xl w-full max-w-5xl flex flex-col h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Sparkles className="w-5 h-5 text-accent-blue" />
            <div>
              <h3 className="text-sm font-bold text-primary flex items-center space-x-2">
                <span>AI Auto-Fix Diff Comparison</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-status-success/15 text-status-success border border-status-success/30">
                  Ready to apply
                </span>
              </h3>
              <p className="text-xs text-secondary">Issue: {issue.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-border text-secondary hover:text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Banner */}
        <div className="px-4 py-2 bg-background/80 border-b border-border text-xs text-secondary flex items-center justify-between">
          <span className="font-mono">
            Left: Original Code (<strong className="text-status-critical">Current</strong>) · Right: AI Refactored Code (<strong className="text-status-success">Suggested Fix</strong>)
          </span>
          <button
            onClick={generateAiFix}
            disabled={loading}
            className="text-[11px] text-accent-blue hover:underline flex items-center space-x-1"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Regenerate Diff</span>
          </button>
        </div>

        {/* Monaco Diff Editor Area */}
        <div className="flex-1 relative w-full h-full">
          {loading ? (
            <div className="absolute inset-0 bg-surface flex flex-col items-center justify-center space-y-3 z-10">
              <div className="w-8 h-8 border-4 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
              <p className="text-xs font-mono text-secondary">AI is synthesizing clean drop-in refactoring...</p>
            </div>
          ) : error ? (
            <div className="absolute inset-0 bg-surface flex flex-col items-center justify-center p-6 text-center space-y-2">
              <AlertTriangle className="w-10 h-10 text-status-warning mx-auto" />
              <h4 className="text-xs font-bold text-primary">Diff Generation Error</h4>
              <p className="text-xs text-secondary max-w-md">{error}</p>
            </div>
          ) : (
            <DiffEditor
              height="100%"
              language={language === 'java' ? 'java' : language === 'typescript' ? 'typescript' : 'python'}
              original={currentCode}
              modified={fixedCode}
              theme="vs-dark"
              options={{
                fontFamily: "'JetBrains Mono', 'Consolas', monospace",
                fontSize: 13,
                lineHeight: 20,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                renderSideBySide: true,
                padding: { top: 12 },
              }}
            />
          )}
        </div>

        {/* Footer actions */}
        <div className="p-3 border-t border-border bg-surface-elevated flex items-center justify-between">
          <span className="text-xs text-secondary italic">
            Review changes carefully before applying directly to your workspace.
          </span>
          <div className="flex space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded text-xs font-medium border border-border hover:bg-border text-secondary hover:text-primary transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyFix}
              disabled={loading || !fixedCode.trim()}
              className="px-4 py-1.5 bg-status-success text-white rounded text-xs font-medium hover:bg-status-success/90 disabled:opacity-50 flex items-center space-x-1.5 shadow-sm"
            >
              <Check className="w-4 h-4" />
              <span>Apply Fix to Editor</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
