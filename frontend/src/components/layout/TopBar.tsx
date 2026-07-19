import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { Shield, Key, LogOut, Code2 } from 'lucide-react';

interface TopBarProps {
  onOpenAdminModal?: () => void;
  onOpenSettingsModal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenAdminModal, onOpenSettingsModal }) => {
  const { user, logout } = useAuthStore();

  return (
    <header className="h-14 border-b border-border bg-surface px-4 flex items-center justify-between z-10 sticky top-0">
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 text-accent-blue font-mono font-bold text-lg tracking-tight">
          <Code2 className="w-6 h-6 animate-pulse" />
          <span>CodeLens AI</span>
        </div>
        <span className="text-xs bg-accent-blue/10 text-accent-blue px-2 py-0.5 rounded border border-accent-blue/20 font-medium">
          Free & Open
        </span>
      </div>

      <div className="flex items-center space-x-4">
        {user?.role === 'ADMIN' && (
          <button
            onClick={onOpenAdminModal}
            className="flex items-center space-x-1.5 text-xs bg-status-info/10 hover:bg-status-info/20 text-status-info px-2.5 py-1.5 rounded border border-status-info/30 font-medium transition-colors"
            title="System API Keys & Admin Settings"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Keys</span>
          </button>
        )}

        <button
          onClick={onOpenSettingsModal}
          className="flex items-center space-x-1.5 text-xs bg-surface-elevated hover:bg-border text-secondary hover:text-primary px-2.5 py-1.5 rounded border border-border transition-colors"
          title="AI Provider & User Settings"
        >
          <Key className="w-3.5 h-3.5 text-accent-purple" />
          <span>{user?.aiProvider || 'OLLAMA'}</span>
        </button>

        <div className="h-5 w-[1px] bg-border" />

        {user ? (
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <img
                src={user.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                alt={user.username}
                className="w-7 h-7 rounded-full bg-surface-elevated border border-border"
              />
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold text-primary leading-tight">{user.fullName || user.username}</span>
                <span className="text-[10px] text-secondary font-mono uppercase">{user.role}</span>
              </div>
            </div>

            <button
              onClick={logout}
              className="p-1.5 text-secondary hover:text-status-critical rounded hover:bg-surface-elevated transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
};
