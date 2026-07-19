import React from 'react';
import { LayoutDashboard, Code, FolderGit2, History, BookOpen, Terminal, Sparkles } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab }) => {
  const navItems = [
    { id: 'workspace', label: 'IDE & Review', icon: Code },
    { id: 'projects', label: 'Upload Project', icon: FolderGit2, badge: 'Full' },
    { id: 'dashboard', label: 'Code Health', icon: LayoutDashboard },
    { id: 'history', label: 'History', icon: History },
    { id: 'snippets', label: 'Snippets', icon: BookOpen },
    { id: 'live', label: 'Live Mode', icon: Sparkles, badge: 'RT' },
  ];

  return (
    <aside className="w-56 border-r border-border bg-surface flex flex-col justify-between p-3 select-none">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-mono uppercase tracking-wider text-secondary">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-accent-blue/15 text-accent-blue border border-accent-blue/20 shadow-sm'
                  : 'text-secondary hover:text-primary hover:bg-surface-elevated'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-accent-blue' : 'text-secondary'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-surface-elevated border border-border text-secondary">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-surface-elevated rounded border border-border text-xs space-y-1.5 text-secondary">
        <div className="font-semibold text-primary flex items-center space-x-1.5">
          <Terminal className="w-3.5 h-3.5 text-status-success" />
          <span>Local & Cloud AI</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          Powered by Ollama, OpenAI, Gemini & Claude. 100% Free & Open Source.
        </p>
      </div>
    </aside>
  );
};
