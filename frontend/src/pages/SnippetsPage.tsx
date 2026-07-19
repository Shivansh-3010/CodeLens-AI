import React from 'react';
import { BookOpen, Plus, Tag } from 'lucide-react';

export const SnippetsPage: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col space-y-6 overflow-y-auto max-w-5xl mx-auto w-full p-4">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-primary flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-status-success" />
            <span>Saved Code Snippets Library</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Store original vs AI-improved versions, tagged by design pattern and framework for instant reference.
          </p>
        </div>
        <button className="flex items-center space-x-1.5 px-3 py-2 bg-status-success hover:bg-status-success/90 text-white rounded text-xs font-bold shadow transition-colors">
          <Plus className="w-4 h-4" />
          <span>Save New Snippet</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface border border-border rounded-lg p-4 space-y-3 hover:border-secondary transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono text-primary">Optional Safety Pattern (Java 21)</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-surface-elevated font-mono text-secondary border border-border">
              Java · Spring Boot
            </span>
          </div>
          <p className="text-xs text-secondary">
            Replaced unsafe <code className="text-accent-blue">.get()</code> calls with <code className="text-accent-blue">.orElseThrow()</code> and domain-specific error mapping.
          </p>
          <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
            <div className="flex items-center space-x-1.5 text-secondary">
              <Tag className="w-3.5 h-3.5 text-accent-purple" />
              <span className="text-[11px]">#CleanCode #NullSafety</span>
            </div>
            <button className="text-accent-blue hover:underline font-mono text-xs">View Before / After →</button>
          </div>
        </div>
      </div>
    </div>
  );
};
