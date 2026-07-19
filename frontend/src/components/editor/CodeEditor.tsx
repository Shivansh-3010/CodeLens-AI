import React, { useRef, useEffect } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useReviewStore } from '../../store/reviewStore';
import { type ReviewIssueDto } from '../../api/review';

export const CodeEditor: React.FC = () => {
  const { currentCode, language, setCode, reviewResult } = useReviewStore();
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    applyDecorations();
  };

  useEffect(() => {
    applyDecorations();
  }, [reviewResult]);

  const applyDecorations = () => {
    if (!editorRef.current || !monacoRef.current) return;
    const monaco = monacoRef.current;
    const editor = editorRef.current;

    const issues = reviewResult?.issues || [];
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
        onChange={(value) => setCode(value || '')}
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
