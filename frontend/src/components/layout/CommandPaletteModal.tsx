import React, { useState, useEffect } from 'react';
import { Search, Play, Beaker, FileText, FolderGit2, LayoutDashboard, Sparkles, BookOpen, Settings, X, Terminal } from 'lucide-react';
import { useReviewStore } from '../../store/reviewStore';

interface CommandItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action: () => void;
  category: 'Actions' | 'Navigation' | 'System';
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onOpenAdminModal?: () => void;
  onOpenSettingsModal?: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenAdminModal,
  onOpenSettingsModal,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { triggerReview } = useReviewStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands: CommandItem[] = [
    {
      id: 'rev-now',
      title: 'Run AI Code Review on Current Editor',
      description: 'Analyze bugs, security vulnerabilities, and clean code scoring',
      icon: <Play className="w-4 h-4 text-accent-blue" />,
      category: 'Actions',
      action: () => { onNavigate('workspace'); triggerReview('OLLAMA'); onClose(); }
    },
    {
      id: 'gen-tests',
      title: 'Open Unit Test Generator & Suite Builder',
      description: 'Synthesizes JUnit 5, Jest, or PyTest test cases with edge handling',
      icon: <Beaker className="w-4 h-4 text-accent-purple" />,
      category: 'Actions',
      action: () => { onNavigate('workspace'); onClose(); }
    },
    {
      id: 'gen-docs',
      title: 'Open Architectural & JavaDoc Documentation Generator',
      description: 'Create clean structured docstrings & concurrency safety notes',
      icon: <FileText className="w-4 h-4 text-accent-blue" />,
      category: 'Actions',
      action: () => { onNavigate('workspace'); onClose(); }
    },
    {
      id: 'nav-ide',
      title: 'Open Online IDE & Diff Reviewer',
      description: 'Switch to Monaco editor workspace',
      icon: <Terminal className="w-4 h-4 text-primary" />,
      category: 'Navigation',
      action: () => { onNavigate('workspace'); onClose(); }
    },
    {
      id: 'nav-projects',
      title: 'Project Audit Scanner & ZIP Upload',
      description: 'Scan complete multi-file archives in parallel',
      icon: <FolderGit2 className="w-4 h-4 text-accent-purple" />,
      category: 'Navigation',
      action: () => { onNavigate('projects'); onClose(); }
    },
    {
      id: 'nav-dashboard',
      title: 'Telemetry & Analytics Dashboard',
      description: 'View severity matrix, issue bars, and quality history',
      icon: <LayoutDashboard className="w-4 h-4 text-accent-blue" />,
      category: 'Navigation',
      action: () => { onNavigate('dashboard'); onClose(); }
    },
    {
      id: 'nav-live',
      title: 'Real-Time WebSocket Live Reviewer',
      description: 'Continuous keystroke code check mode',
      icon: <Sparkles className="w-4 h-4 text-status-success" />,
      category: 'Navigation',
      action: () => { onNavigate('live'); onClose(); }
    },
    {
      id: 'nav-snippets',
      title: 'Saved Code Snippets Library',
      description: 'Before/after refactoring patterns collection',
      icon: <BookOpen className="w-4 h-4 text-status-warning" />,
      category: 'Navigation',
      action: () => { onNavigate('snippets'); onClose(); }
    },
    {
      id: 'nav-settings',
      title: 'System Settings & Personal BYOK Keys',
      description: 'Configure Ollama, OpenAI, Gemini API keys',
      icon: <Settings className="w-4 h-4 text-secondary" />,
      category: 'System',
      action: () => { if (onOpenSettingsModal) onOpenSettingsModal(); onClose(); }
    },
    {
      id: 'nav-admin',
      title: 'Admin System-Wide API Keys Management',
      description: 'Configure global fallback keys for all developers',
      icon: <Settings className="w-4 h-4 text-status-info" />,
      category: 'System',
      action: () => { if (onOpenAdminModal) onOpenAdminModal(); onClose(); }
    }
  ];

  const filtered = commands.filter(c =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Search bar */}
        <div className="p-3.5 border-b border-border flex items-center space-x-3 bg-surface-elevated">
          <Search className="w-5 h-5 text-accent-blue shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            placeholder="Type a command or jump to workspace (Ctrl+Shift+P)..."
            className="w-full bg-transparent text-sm font-mono text-primary placeholder:text-secondary/60 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-border text-secondary hover:text-primary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-[50vh] overflow-y-auto divide-y divide-border/40 p-2 space-y-1">
          {filtered.length > 0 ? (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                onClick={cmd.action}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full p-3 rounded-lg flex items-center justify-between text-left transition-colors cursor-pointer ${
                  selectedIndex === idx ? 'bg-accent-blue/15 border border-accent-blue/30' : 'hover:bg-surface-elevated'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded bg-background border border-border/60">
                    {cmd.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-mono text-primary">{cmd.title}</h4>
                    <p className="text-[11px] text-secondary font-sans mt-0.5">{cmd.description}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-border/80 text-secondary uppercase">
                  {cmd.category}
                </span>
              </button>
            ))
          ) : (
            <div className="py-8 text-center text-xs font-mono text-secondary">
              No matching commands found.
            </div>
          )}
        </div>

        {/* Footer shortcuts info */}
        <div className="p-2.5 border-t border-border bg-surface-elevated flex items-center justify-between text-[11px] font-mono text-secondary">
          <div className="flex items-center space-x-3">
            <span>↑↓ to navigate</span>
            <span>ENTER to select</span>
            <span>ESC to close</span>
          </div>
          <span>CodeLens AI Command Center v2.0</span>
        </div>
      </div>
    </div>
  );
};
