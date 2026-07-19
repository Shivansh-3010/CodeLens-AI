import React, { useState, useEffect } from 'react';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/auth';
import { Shield, Key, Check, AlertCircle, X } from 'lucide-react';
import { CommandPaletteModal } from './CommandPaletteModal';

interface AppShellProps {
  children: React.ReactNode;
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, activeTab, onSelectTab }) => {
  const { user, updateUser } = useAuthStore();
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Admin System Keys state
  const [systemKeys, setSystemKeys] = useState({
    openaiKey: '',
    geminiKey: '',
    claudeKey: '',
    ollamaUrl: 'http://localhost:11434',
  });
  const [adminSaving, setAdminSaving] = useState(false);
  const [adminMessage, setAdminMessage] = useState<string | null>(null);

  // User Settings state
  const [userSettings, setUserSettings] = useState({
    fullName: user?.fullName || '',
    aiProvider: user?.aiProvider || 'OLLAMA',
    aiApiKey: '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [userSaving, setUserSaving] = useState(false);
  const [userMessage, setUserMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAdminModalOpen && user?.role === 'ADMIN') {
      authApi.getSystemKeys().then((res) => {
        if (res.success && res.data) {
          setSystemKeys({
            openaiKey: res.data.openaiKey || '',
            geminiKey: res.data.geminiKey || '',
            claudeKey: res.data.claudeKey || '',
            ollamaUrl: res.data.ollamaUrl || 'http://localhost:11434',
          });
        }
      }).catch(console.error);
    }
  }, [isAdminModalOpen, user]);

  const handleSaveAdminKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminSaving(true);
    setAdminMessage(null);
    try {
      const res = await authApi.updateSystemKeys(systemKeys);
      if (res.success) {
        setAdminMessage('System API keys saved successfully across the platform.');
      }
    } catch (err: any) {
      setAdminMessage('Error: ' + (err.message || 'Failed to save system keys'));
    } finally {
      setAdminSaving(false);
    }
  };

  const handleSaveUserSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserSaving(true);
    setUserMessage(null);
    try {
      const res = await authApi.updateSettings(userSettings);
      if (res.success && res.data) {
        updateUser(res.data);
        setUserMessage('User preferences updated successfully.');
      }
    } catch (err: any) {
      setUserMessage('Error: ' + (err.message || 'Failed to save settings'));
    } finally {
      setUserSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <TopBar
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} onSelectTab={onSelectTab} />
        <main className="flex-1 overflow-auto bg-background p-4 flex flex-col relative">
          {children}
        </main>
      </div>

      {/* Admin System Keys Modal */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-lg max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center space-x-2 text-status-info font-bold text-base">
                <Shield className="w-5 h-5" />
                <span>Admin System-Wide API Keys</span>
              </div>
              <button
                onClick={() => setIsAdminModalOpen(false)}
                className="text-secondary hover:text-primary p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-secondary leading-relaxed">
              Configure system-wide default API keys. Regular users who do not provide their own personal override keys will automatically use these system credentials for free unlimited code reviews. Admins bypass all upload quotas.
            </p>

            <form onSubmit={handleSaveAdminKeys} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">OpenAI API Key (System Default)</label>
                <input
                  type="password"
                  value={systemKeys.openaiKey}
                  onChange={(e) => setSystemKeys({ ...systemKeys, openaiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary font-mono text-xs focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Google Gemini API Key (System Default)</label>
                <input
                  type="password"
                  value={systemKeys.geminiKey}
                  onChange={(e) => setSystemKeys({ ...systemKeys, geminiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary font-mono text-xs focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Anthropic Claude API Key (System Default)</label>
                <input
                  type="password"
                  value={systemKeys.claudeKey}
                  onChange={(e) => setSystemKeys({ ...systemKeys, claudeKey: e.target.value })}
                  placeholder="sk-ant-..."
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary font-mono text-xs focus:outline-none focus:border-accent-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Ollama Local URL (System Default)</label>
                <input
                  type="text"
                  value={systemKeys.ollamaUrl}
                  onChange={(e) => setSystemKeys({ ...systemKeys, ollamaUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary font-mono text-xs focus:outline-none focus:border-accent-blue"
                />
              </div>

              {adminMessage && (
                <div className={`p-2.5 rounded text-xs flex items-center space-x-2 ${
                  adminMessage.startsWith('Error') ? 'bg-status-critical/10 text-status-critical' : 'bg-status-success/10 text-status-success'
                }`}>
                  {adminMessage.startsWith('Error') ? <AlertCircle className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
                  <span>{adminMessage}</span>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-secondary hover:text-primary bg-surface-elevated rounded border border-border"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={adminSaving}
                  className="px-4 py-2 text-xs font-medium bg-accent-blue hover:bg-accent-blue/90 text-white rounded transition-colors shadow"
                >
                  {adminSaving ? 'Saving...' : 'Save System Keys'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-lg max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center space-x-2 text-accent-purple font-bold text-base">
                <Key className="w-5 h-5" />
                <span>AI Provider & User Preferences</span>
              </div>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className="text-secondary hover:text-primary p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUserSettings} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Preferred AI Provider</label>
                <select
                  value={userSettings.aiProvider}
                  onChange={(e) => setUserSettings({ ...userSettings, aiProvider: e.target.value as any })}
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary text-xs focus:outline-none focus:border-accent-purple"
                >
                  <option value="OLLAMA">Ollama (Local & Free)</option>
                  <option value="OPENAI">OpenAI (GPT-4o / GPT-4)</option>
                  <option value="GEMINI">Google Gemini (3.1 Pro / 1.5 Pro)</option>
                  <option value="CLAUDE">Anthropic Claude (3.5 Sonnet / Opus)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Personal Override API Key (Optional)</label>
                <input
                  type="password"
                  value={userSettings.aiApiKey}
                  onChange={(e) => setUserSettings({ ...userSettings, aiApiKey: e.target.value })}
                  placeholder={user?.hasCustomApiKey ? '******** (Custom key stored)' : 'Leave blank to use System Default key'}
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary font-mono text-xs focus:outline-none focus:border-accent-purple"
                />
                <span className="text-[10px] text-secondary mt-1 block">
                  If left blank, reviews will automatically run using the system-wide Admin API keys or local Ollama instance.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Display Name</label>
                <input
                  type="text"
                  value={userSettings.fullName}
                  onChange={(e) => setUserSettings({ ...userSettings, fullName: e.target.value })}
                  className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary text-xs focus:outline-none focus:border-accent-purple"
                />
              </div>

              {userMessage && (
                <div className={`p-2.5 rounded text-xs flex items-center space-x-2 ${
                  userMessage.startsWith('Error') ? 'bg-status-critical/10 text-status-critical' : 'bg-status-success/10 text-status-success'
                }`}>
                  {userMessage.startsWith('Error') ? <AlertCircle className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
                  <span>{userMessage}</span>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-secondary hover:text-primary bg-surface-elevated rounded border border-border"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={userSaving}
                  className="px-4 py-2 text-xs font-medium bg-accent-purple hover:bg-accent-purple/90 text-white rounded transition-colors shadow"
                >
                  {userSaving ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(tab) => onSelectTab(tab)}
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
      />
    </div>
  );
};
