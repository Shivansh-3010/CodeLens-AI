import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useReviewStore } from '../../store/reviewStore';
import { X, Copy, Check, Sparkles, FileText, Beaker } from 'lucide-react';

interface GeneratedCodeModalProps {
  title: string;
  type: 'TEST' | 'DOC';
  content: string | null;
  loading: boolean;
  onClose: () => void;
}

export const GeneratedCodeModal: React.FC<GeneratedCodeModalProps> = ({
  title,
  type,
  content,
  loading,
  onClose,
}) => {
  const { language, setCode } = useReviewStore();
  const [copied, setCopied] = useState(false);

  if (!content && !loading) return null;

  const handleCopy = () => {
    if (content) {
      navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReplaceEditor = () => {
    if (content) {
      setCode(content);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-lg shadow-2xl w-full max-w-4xl flex flex-col h-[80vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            {type === 'TEST' ? (
              <Beaker className="w-5 h-5 text-accent-purple" />
            ) : (
              <FileText className="w-5 h-5 text-accent-blue" />
            )}
            <div>
              <h3 className="text-sm font-bold text-primary flex items-center space-x-2">
                <span>{title}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-accent-blue/15 text-accent-blue border border-accent-blue/30 uppercase">
                  AI Synthesized
                </span>
              </h3>
              <p className="text-xs text-secondary">
                {type === 'TEST'
                  ? 'Ready-to-run unit test suite with edge cases and mocking'
                  : 'Clean architectural & functional documentation'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-border text-secondary hover:text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Monaco Editor / Loading Area */}
        <div className="flex-1 relative w-full h-full bg-background">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 z-10">
              <div className="w-8 h-8 border-4 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
              <p className="text-xs font-mono text-secondary">
                AI is structuring high-precision {type === 'TEST' ? 'test harnesses' : 'documentation'}...
              </p>
            </div>
          ) : (
            <Editor
              height="100%"
              language={language === 'java' ? 'java' : language === 'typescript' ? 'typescript' : 'python'}
              value={content || ''}
              theme="vs-dark"
              options={{
                fontFamily: "'JetBrains Mono', 'Consolas', monospace",
                fontSize: 13,
                lineHeight: 20,
                minimap: { enabled: false },
                readOnly: true,
                padding: { top: 12 },
              }}
            />
          )}
        </div>

        {/* Footer actions */}
        <div className="p-3 border-t border-border bg-surface-elevated flex items-center justify-between">
          <span className="text-xs text-secondary font-mono">
            Generated using AI Senior Software Engineer reasoning
          </span>
          <div className="flex space-x-2">
            <button
              onClick={handleCopy}
              disabled={loading || !content}
              className="px-4 py-1.5 bg-surface hover:bg-border text-primary rounded text-xs font-medium border border-border transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              {copied ? <Check className="w-4 h-4 text-status-success" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
            </button>
            <button
              onClick={handleReplaceEditor}
              disabled={loading || !content}
              className="px-4 py-1.5 bg-accent-blue text-white rounded text-xs font-medium hover:bg-accent-blue/90 disabled:opacity-50 transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>Insert into Editor</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
