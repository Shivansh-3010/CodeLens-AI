import React from 'react';
import { Sparkles, Zap, Radio, CheckCircle2 } from 'lucide-react';

export const LivePage: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col space-y-6 overflow-y-auto max-w-4xl mx-auto w-full p-4">
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-bold font-mono tracking-tight text-primary flex items-center space-x-2">
          <Sparkles className="w-6 h-6 text-accent-purple animate-pulse" />
          <span>Real-Time WebSocket Live Review</span>
        </h1>
        <p className="text-xs text-secondary mt-1">
          Stream continuous AI code review directly over STOMP WebSockets as you type without blocking the UI thread.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-status-success font-mono font-bold text-sm">
            <Radio className="w-4 h-4 animate-ping" />
            <span>STOMP WebSocket Connection Status: ACTIVE (/topic/review)</span>
          </div>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-elevated text-secondary border border-border">
            Debounce: 2500ms
          </span>
        </div>

        <p className="text-xs text-secondary leading-relaxed">
          When toggled on inside the main IDE workspace, every keystroke pauses for 2.5 seconds before a lightweight live scan prompt is dispatched over WebSockets. Annotations instantly populate inside Monaco editor's margin decorations.
        </p>

        <div className="flex items-center space-x-4 pt-2 border-t border-border text-xs">
          <div className="flex items-center space-x-1.5 text-accent-blue">
            <Zap className="w-4 h-4" />
            <span>Ollama & Cloud Models compatible</span>
          </div>
          <div className="flex items-center space-x-1.5 text-status-success">
            <CheckCircle2 className="w-4 h-4" />
            <span>Zero latency overhead</span>
          </div>
        </div>
      </div>
    </div>
  );
};
