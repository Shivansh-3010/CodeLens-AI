import React from 'react';
import { History, Search, Filter, ArrowRight } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col space-y-6 overflow-y-auto max-w-5xl mx-auto w-full p-4">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-tight text-primary flex items-center space-x-2">
            <History className="w-6 h-6 text-accent-purple" />
            <span>Review History & Audit Log</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Browse, search, and compare past code reviews across single snippets and uploaded projects.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center space-x-3 bg-surface p-3 rounded-lg border border-border">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-secondary absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by file name, issue title, or severity..."
            className="w-full bg-surface-elevated border border-border rounded pl-9 pr-3 py-1.5 text-xs text-primary focus:outline-none focus:border-accent-purple"
          />
        </div>
        <button className="flex items-center space-x-1.5 px-3 py-1.5 bg-surface-elevated hover:bg-border text-secondary rounded text-xs border border-border">
          <Filter className="w-3.5 h-3.5" />
          <span>All Categories</span>
        </button>
      </div>

      {/* History List */}
      <div className="space-y-3">
        <div className="bg-surface border border-border rounded-lg p-4 flex items-center justify-between hover:border-secondary transition-colors cursor-pointer">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold font-mono text-primary">UserService.java</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-status-critical/15 text-status-critical font-bold">
                HIGH SEVERITY
              </span>
              <span className="text-xs text-secondary font-mono">• 2 mins ago</span>
            </div>
            <p className="text-xs text-secondary">
              Detected <code className="text-accent-blue">Optional.get()</code> potential NoSuchElementException and missing `@Transactional`.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-mono font-bold text-status-warning">Score: 74/100</span>
            <ArrowRight className="w-4 h-4 text-secondary" />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4 flex items-center justify-between hover:border-secondary transition-colors cursor-pointer">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold font-mono text-primary">my-spring-app.zip (Full Project)</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-accent-blue/15 text-accent-blue font-bold">
                PROJECT UPLOAD
              </span>
              <span className="text-xs text-secondary font-mono">• Yesterday</span>
            </div>
            <p className="text-xs text-secondary">
              Analyzed 42 Java files. Identified 2 architecture layer violations and 1 outdated JWT library.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-mono font-bold text-status-success">Score: 88/100</span>
            <ArrowRight className="w-4 h-4 text-secondary" />
          </div>
        </div>
      </div>
    </div>
  );
};
