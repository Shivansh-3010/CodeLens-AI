import React, { useState } from 'react';
import { type ReviewIssueDto, reviewApi } from '../../api/review';
import { useReviewStore } from '../../store/reviewStore';
import { X, Sparkles, Send, BookOpen, MessageSquare } from 'lucide-react';

interface ExplainModalProps {
  issue: ReviewIssueDto | null;
  onClose: () => void;
}

export const ExplainModal: React.FC<ExplainModalProps> = ({ issue, onClose }) => {
  const { currentCode, language } = useReviewStore();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(issue?.explanation || null);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai'; text: string }[]>(
    issue?.explanation ? [{ role: 'ai', text: issue.explanation }] : []
  );

  if (!issue) return null;

  const handleAskQuestion = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!question.trim() && chatHistory.length > 0) return;

    const userQ = question.trim() || 'Please explain this finding and why it matters in production.';
    setQuestion('');
    setChatHistory((prev) => [...prev, { role: 'user', text: userQ }]);
    setLoading(true);

    try {
      const res = await reviewApi.explainIssue({
        code: currentCode,
        language,
        issue,
        userQuestion: userQ,
      });

      if (res.success && res.data) {
        setChatHistory((prev) => [...prev, { role: 'ai', text: res.data }]);
        if (!aiExplanation) setAiExplanation(res.data);
      } else {
        setChatHistory((prev) => [...prev, { role: 'ai', text: 'Could not generate explanation at this moment.' }]);
      }
    } catch (err: any) {
      setChatHistory((prev) => [...prev, { role: 'ai', text: `Error: ${err.message || 'Failed to connect to AI mentor'}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-lg shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-accent-blue" />
            <div>
              <h3 className="text-sm font-bold text-primary flex items-center space-x-2">
                <span>AI Mentor Explanation</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-accent-blue/15 text-accent-blue border border-accent-blue/30">
                  {issue.category}
                </span>
              </h3>
              <p className="text-xs text-secondary">{issue.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-border text-secondary hover:text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Code Snippet Box */}
        <div className="p-3 bg-background border-b border-border font-mono text-xs overflow-x-auto text-secondary">
          <div className="text-[10px] uppercase tracking-wider text-accent-blue font-bold mb-1">
            Target Line {issue.startLine || 1}
          </div>
          <div className="text-primary bg-surface p-2 rounded border border-border/60">
            <code>{issue.description}</code>
          </div>
        </div>

        {/* Chat History / Explanation Box */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
          {chatHistory.length === 0 && (
            <div className="text-center py-8 text-secondary space-y-2">
              <Sparkles className="w-8 h-8 text-accent-purple mx-auto animate-pulse" />
              <p>Click below or type a question to get an interactive architectural walkthrough.</p>
              <button
                onClick={() => handleAskQuestion()}
                className="mt-2 px-3 py-1.5 bg-accent-blue text-white rounded font-medium hover:bg-accent-blue/90"
              >
                Generate Detailed Explanation
              </button>
            </div>
          )}

          {chatHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <span className="text-[10px] font-mono text-secondary flex items-center space-x-1">
                {msg.role === 'user' ? (
                  <>
                    <span>You</span>
                    <MessageSquare className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-accent-blue" />
                    <span>AI Senior Engineer</span>
                  </>
                )}
              </span>
              <div
                className={`p-3 rounded-lg max-w-[85%] leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-accent-blue text-white rounded-br-none'
                    : 'bg-surface-elevated border border-border text-primary rounded-bl-none font-mono text-[11.5px]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-secondary text-xs italic p-2">
              <div className="w-4 h-4 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
              <span>AI Senior Engineer is analyzing the AST and composing response...</span>
            </div>
          )}
        </div>

        {/* Question Input */}
        <form onSubmit={handleAskQuestion} className="p-3 border-t border-border bg-surface-elevated flex space-x-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask follow-up question (e.g. 'Is there a safer alternative in Java 21?')..."
            className="flex-1 bg-background border border-border rounded px-3 py-2 text-xs text-primary focus:outline-none focus:border-accent-blue"
          />
          <button
            type="submit"
            disabled={loading || (!question.trim() && chatHistory.length > 0)}
            className="px-4 py-2 bg-accent-blue text-white rounded text-xs font-medium hover:bg-accent-blue/90 disabled:opacity-50 flex items-center space-x-1"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
