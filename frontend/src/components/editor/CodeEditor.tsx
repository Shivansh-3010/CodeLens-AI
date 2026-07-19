import React, { useRef, useEffect } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useReviewStore } from '../../store/reviewStore';
import { type ReviewIssueDto } from '../../api/review';
import { useLiveReview } from '../../hooks/useLiveReview';

export const CodeEditor: React.FC = () => {
  const { currentCode, language, fileName, setCode, reviewResult, isLiveReviewEnabled, selectedProvider } = useReviewStore();
  const { isConnected, liveReviewResult, triggerLiveReview } = useLiveReview();
  
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeReviewResult = (isLiveReviewEnabled && liveReviewResult) ? liveReviewResult : reviewResult;

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    applyDecorations();
  };

  useEffect(() => {
    applyDecorations();
  }, [activeReviewResult]);

  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);

    if (isLiveReviewEnabled && isConnected) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => {
        // Trigger live STOMP review
        triggerLiveReview(newCode, language, fileName, selectedProvider); 
      }, 2500);
    }
  };
  const applyDecorations = () => {
    if (!editorRef.current || !monacoRef.current) return;
    const monaco = monacoRef.current;
    const editor = editorRef.current;

    const issues = activeReviewResult?.issues || [];
    const newDecorations = issues.map((issue: ReviewIssueDto) => {
      const start = issue.startLine || 1;
      const end = issue.endLine || start;
      const colorClass = getDecorationClass(issue.severity);

      return {
        range: new monaco.Range(start, 1, end, 100),
        options: {
          isWholeLine: true,
          className: colorClass,
          glyphMarginClassName: `glyph-issue-${issue.severity.toLowerCase()}`,
          hoverMessage: {
            value: `**[${issue.severity}] ${issue.category}: ${issue.title}**\n\n${issue.description}\n\n*Fix:* \`${issue.suggestedFix || 'See explanation panel'}\``
          }
        }
      };
    });

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  };

  const getDecorationClass = (severity: string) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
      case 'HIGH':
        return 'bg-status-critical/20 border-l-4 border-status-critical';
      case 'MEDIUM':
      case 'WARNING':
        return 'bg-status-warning/20 border-l-4 border-status-warning';
      default:
        return 'bg-accent-blue/15 border-l-4 border-accent-blue';
    }
  };

  return (
    <div className="flex-1 h-full w-full relative border-r border-border overflow-hidden">
      <Editor
        height="100%"
        width="100%"
        language={language === 'java' ? 'java' : language === 'typescript' ? 'typescript' : 'python'}
        value={currentCode}
        onChange={handleCodeChange}
        theme="vs-dark"
        onMount={handleEditorDidMount}
        options={{
          fontFamily: "'JetBrains Mono', 'Consolas', monospace",
          fontSize: 13,
          lineHeight: 20,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          glyphMargin: true,
          padding: { top: 12 },
          renderWhitespace: 'selection',
        }}
      />
    </div>
  );
};
