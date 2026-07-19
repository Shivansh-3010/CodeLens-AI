import { useState, useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { AuthPage } from './pages/AuthPage';
import { AppShell } from './components/layout/AppShell';
import { WorkspacePage } from './pages/WorkspacePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { SnippetsPage } from './pages/SnippetsPage';
import { LivePage } from './pages/LivePage';

export function App() {
  const { user, token, checkAuth, isLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState('workspace');

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading && !user) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col justify-center items-center font-mono text-xs text-secondary space-y-3">
        <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
        <span>Initializing CodeLens AI Platform...</span>
      </div>
    );
  }

  if (!token || !user) {
    return <AuthPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'workspace':
        return <WorkspacePage />;
      case 'projects':
        return <ProjectsPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'history':
        return <HistoryPage />;
      case 'snippets':
        return <SnippetsPage />;
      case 'live':
        return <LivePage />;
      default:
        return <WorkspacePage />;
    }
  };

  return (
    <AppShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {renderContent()}
    </AppShell>
  );
}

export default App;
