import React, { useState } from 'react';
import { Play, Cpu, Beaker, FileText } from 'lucide-react';
import { useReviewStore } from '../store/reviewStore';
import { CodeEditor } from '../components/editor/CodeEditor';
import { ReviewPanel } from '../components/editor/ReviewPanel';
import { IssueList } from '../components/editor/IssueList';
import { ExplainModal } from '../components/editor/ExplainModal';
import { FixModal } from '../components/editor/FixModal';
import { GeneratedCodeModal } from '../components/editor/GeneratedCodeModal';
import { type ReviewIssueDto, reviewApi } from '../api/review';

interface WorkspacePageProps {
  onTriggerReview?: () => void;
}

export const WorkspacePage: React.FC<WorkspacePageProps> = () => {
  const {
    currentCode,
    language,
    fileName,
    setLanguage,
    setFileName,
    triggerReview,
    isReviewing,
    selectedProvider,
    setSelectedProvider,
  } = useReviewStore();

  const [explainIssue, setExplainIssue] = useState<ReviewIssueDto | null>(null);
  const [fixIssue, setFixIssue] = useState<ReviewIssueDto | null>(null);

  // Test Case / Doc Generator State
  const [genModalTitle, setGenModalTitle] = useState<string>('');
  const [genModalType, setGenModalType] = useState<'TEST' | 'DOC'>('TEST');
  const [genContent, setGenContent] = useState<string | null>(null);
  const [genLoading, setGenLoading] = useState<boolean>(false);
  const [isGenModalOpen, setIsGenModalOpen] = useState<boolean>(false);

  const handleReviewClick = () => {
    triggerReview(selectedProvider);
  };

  const handleGenerateTests = async () => {
    setGenModalTitle('AI Generated Unit & Edge-Case Test Suite');
    setGenModalType('TEST');
    setGenContent(null);
    setGenLoading(true);
    setIsGenModalOpen(true);

    try {
      const res = await reviewApi.generateTestCases({
        code: currentCode,
        language,
        fileName,
        providerOverride: selectedProvider,
      });
      if (res.success && res.data) {
        setGenContent(res.data);
      }
    } catch (ignored) {} finally {
      setGenLoading(false);
    }
  };

  const handleGenerateDocs = async () => {
    setGenModalTitle('AI Generated Architectural Documentation');
    setGenModalType('DOC');
    setGenContent(null);
    setGenLoading(true);
    setIsGenModalOpen(true);

    try {
      const res = await reviewApi.generateDocumentation({
        code: currentCode,
        language,
        fileName,
        providerOverride: selectedProvider,
      });
      if (res.success && res.data) {
        setGenContent(res.data);
      }
    } catch (ignored) {} finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-surface rounded-lg border border-border shadow-sm relative">
      {/* Editor Top Toolbar */}
      <div className="h-11 border-b border-border px-3 flex items-center justify-between bg-surface-elevated select-none shrink-0">
        <div className="flex items-center space-x-2">
          <div className="flex bg-background rounded border border-border p-0.5 text-xs font-mono items-center">
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="px-2.5 py-0.5 rounded bg-accent-blue/15 text-accent-blue font-semibold bg-transparent focus:outline-none w-36 text-center"
            />
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-background border border-border rounded px-2.5 py-1 text-xs font-mono text-secondary focus:outline-none focus:border-accent-blue"
          >
            <option value="java">Java 21</option>
            <option value="typescript">TypeScript / JS</option>
            <option value="python">Python 3</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          {/* Provider Selector */}
          
          {/* Live Review Toggle */}
          <div className="flex items-center space-x-2 px-2 py-1 bg-surface border border-border rounded">
            <span className="text-[10px] font-mono font-bold text-secondary uppercase tracking-wider">Live Review</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={useReviewStore.getState().isLiveReviewEnabled}
                onChange={(e) => useReviewStore.setState({ isLiveReviewEnabled: e.target.checked })}
              />
              <div className="w-7 h-4 bg-surface-elevated border border-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-secondary peer-checked:after:bg-accent-purple after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-accent-purple/20"></div>
            </label>
          </div>

          <div className="flex items-center space-x-1.5 px-2 py-1 bg-background border border-border rounded text-xs text-secondary">
            <Cpu className="w-3.5 h-3.5 text-accent-blue" />
            <span className="text-[10px] font-mono uppercase">AI:</span>
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="bg-transparent text-primary font-mono text-xs focus:outline-none cursor-pointer"
            >
              <option value="OLLAMA">Ollama (Local Free)</option>
              <option value="OPENAI">OpenAI GPT-4o</option>
              <option value="GEMINI">Google Gemini 3.5 Flash</option>
              <option value="CLAUDE">Anthropic Claude 3.5</option>
            </select>
          </div>

          <button
            onClick={handleReviewClick}
            disabled={isReviewing}
            className="flex items-center space-x-1.5 px-4 py-1.5 bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 text-white rounded text-xs font-medium transition-colors shadow-sm cursor-pointer"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isReviewing ? 'animate-spin' : ''}`} />
            <span>{isReviewing ? 'Reviewing...' : 'Review Now'}</span>
          </button>
          
          <button
            onClick={handleGenerateTests}
            disabled={isReviewing}
            title="Generate comprehensive unit test suite"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface hover:bg-border text-secondary hover:text-primary rounded text-xs font-medium border border-border transition-colors cursor-pointer"
          >
            <Beaker className="w-3.5 h-3.5 text-accent-purple" />
            <span>Generate Tests</span>
          </button>

          <button
            onClick={handleGenerateDocs}
            disabled={isReviewing}
            title="Generate JavaDoc / architectural documentation"
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface hover:bg-border text-secondary hover:text-primary rounded text-xs font-medium border border-border transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-accent-blue" />
            <span>Add Docs</span>
          </button>
        </div>
      </div>

      {/* Editor & Right Panel Split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left/Middle: Editor + Bottom Issue Table */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <CodeEditor />
          <IssueList
            onSelectIssue={(issue) => {
              setExplainIssue(issue);
            }}
          />
        </div>

        {/* Right Review Sidebar Panel */}
        <ReviewPanel
          onExplain={(issue) => setExplainIssue(issue)}
          onFix={(issue) => setFixIssue(issue)}
        />
      </div>

      {/* Modals */}
      <ExplainModal
        issue={explainIssue}
        onClose={() => setExplainIssue(null)}
      />

      <FixModal
        issue={fixIssue}
        onClose={() => setFixIssue(null)}
      />

      {isGenModalOpen && (
        <GeneratedCodeModal
          title={genModalTitle}
          type={genModalType}
          content={genContent}
          loading={genLoading}
          onClose={() => setIsGenModalOpen(false)}
        />
      )}
    </div>
  );
};
