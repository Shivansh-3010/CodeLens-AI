import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { dashboardApi, type DashboardSummaryDto } from '../api/dashboard';
import { LayoutDashboard, Activity, ShieldCheck, Zap, Code2, AlertTriangle, ArrowUpRight, CheckCircle2, FolderGit2, FileCode } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const res = await dashboardApi.getSummary();
      if (res.success && res.data) {
        setSummary(res.data);
      }
    } catch (ignored) {
    } finally {
      setLoading(false);
    }
  };

  if (loading || !summary) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-3 bg-background">
        <div className="w-8 h-8 border-4 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
        <p className="text-xs font-mono text-secondary">Synthesizing holistic quality telemetry...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6 space-y-6 max-w-6xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold font-mono tracking-tight text-primary flex items-center space-x-2.5">
            <LayoutDashboard className="w-6 h-6 text-accent-blue" />
            <span>Developer Review Telemetry & Dashboard</span>
          </h1>
          <p className="text-xs text-secondary mt-1 font-sans">
            Real-time insight into AI reviews, cross-file architectural scores, and security findings across your team or workspace.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono px-3 py-1 bg-surface border border-border rounded text-secondary">
          <Activity className="w-4 h-4 text-status-success animate-pulse" />
          <span>Active Session: {user ? user.username : 'Guest Mode'}</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-accent-blue/40 transition-colors">
          <div className="flex items-center justify-between text-secondary">
            <span className="text-xs font-mono uppercase tracking-wider">Total Scans Conducted</span>
            <FileCode className="w-4 h-4 text-accent-blue" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-primary">{summary.totalReviewsCount}</span>
            <span className="text-[11px] font-mono text-status-success flex items-center">
              <ArrowUpRight className="w-3 h-3" /> +12% this week
            </span>
          </div>
          <span className="text-[10px] text-secondary font-mono">
            {summary.totalProjectsScanned} holistic multi-file archives
          </span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-status-success/40 transition-colors">
          <div className="flex items-center justify-between text-secondary">
            <span className="text-xs font-mono uppercase tracking-wider">Average Code Health</span>
            <ShieldCheck className="w-4 h-4 text-status-success" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-status-success">{summary.averageOverallScore}/100</span>
            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-status-success/15 text-status-success">
              Prime
            </span>
          </div>
          <span className="text-[10px] text-secondary font-mono">
            Aggregated across all AI audit engines
          </span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-status-critical/40 transition-colors">
          <div className="flex items-center justify-between text-secondary">
            <span className="text-xs font-mono uppercase tracking-wider">Security & Vulnerability Score</span>
            <AlertTriangle className="w-4 h-4 text-status-critical" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-status-critical">{summary.averageSecurityScore}/100</span>
            <span className="text-[11px] font-mono text-secondary">
              ({summary.totalCriticalIssues} critical alerts)
            </span>
          </div>
          <span className="text-[10px] text-secondary font-mono">
            Checking SQLi, secrets & OWASP Top 10
          </span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-accent-purple/40 transition-colors">
          <div className="flex items-center justify-between text-secondary">
            <span className="text-xs font-mono uppercase tracking-wider">Clean Code Rating</span>
            <Code2 className="w-4 h-4 text-accent-purple" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-accent-purple">{summary.averageCleanCodeScore}/100</span>
            <span className="text-[11px] font-mono text-secondary">
              ({summary.totalWarningIssues} warnings)
            </span>
          </div>
          <span className="text-[10px] text-secondary font-mono">
            SOLID principles & naming conventions
          </span>
        </div>
      </div>

      {/* Middle Section: Issue Breakdown + Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Bars */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-primary">Issues Flagged by Category</span>
            <span className="text-[10px] font-mono text-secondary">Total: {summary.totalCriticalIssues + summary.totalWarningIssues + summary.totalInfoIssues} issues</span>
          </div>

          <div className="space-y-3 pt-2">
            {summary.issuesByCategory && Object.entries(summary.issuesByCategory).map(([category, count], idx) => {
              const maxVal = Math.max(...Object.values(summary.issuesByCategory || { a: 1 }));
              const pct = Math.min(100, Math.round((count / (maxVal || 1)) * 100));
              const colors = [
                'bg-status-critical',
                'bg-status-warning',
                'bg-accent-blue',
                'bg-accent-purple'
              ];
              const colorClass = colors[idx % colors.length];

              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-primary font-medium">{category}</span>
                    <span className="text-secondary">{count} occurrences ({pct}%)</span>
                  </div>
                  <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-border/60">
                    <div
                      className={`h-full ${colorClass} transition-all duration-500 rounded-full`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Severity Matrix / Summary */}
        <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-primary">Severity Matrix</span>
            <Zap className="w-4 h-4 text-status-warning" />
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-lg bg-status-critical/10 border border-status-critical/20 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-status-critical">High / Critical</span>
              <span className="text-sm font-mono font-extrabold text-status-critical">{summary.totalCriticalIssues}</span>
            </div>
            <div className="p-3 rounded-lg bg-status-warning/10 border border-status-warning/20 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-status-warning">Medium / Warning</span>
              <span className="text-sm font-mono font-extrabold text-status-warning">{summary.totalWarningIssues}</span>
            </div>
            <div className="p-3 rounded-lg bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-accent-blue">Low / Info / Stylistic</span>
              <span className="text-sm font-mono font-extrabold text-accent-blue">{summary.totalInfoIssues}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-border/80 flex items-center space-x-2 text-[11px] text-secondary font-sans">
            <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
            <span>All critical issues come with AI drop-in fixes.</span>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-surface border border-border rounded-xl p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="text-xs font-bold font-mono uppercase tracking-wider text-primary flex items-center space-x-2">
            <Activity className="w-4 h-4 text-accent-blue" />
            <span>Recent Code Review & Project Audit Log</span>
          </span>
          <span className="text-[10px] font-mono text-secondary">Showing last {summary.recentActivities?.length || 0} reviews</span>
        </div>

        <div className="divide-y divide-border/60">
          {summary.recentActivities && summary.recentActivities.length > 0 ? (
            summary.recentActivities.map((act) => (
              <div key={`${act.type}-${act.id}`} className="py-3 flex items-center justify-between hover:bg-surface-elevated/50 px-2 rounded transition-colors">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded ${act.type === 'PROJECT' ? 'bg-accent-purple/15 text-accent-purple' : 'bg-accent-blue/15 text-accent-blue'}`}>
                    {act.type === 'PROJECT' ? <FolderGit2 className="w-4 h-4" /> : <FileCode className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-mono text-primary">{act.title}</h4>
                    <span className="text-[10px] font-mono text-secondary">
                      {act.type === 'PROJECT' ? 'Multi-File Holistic Audit' : 'Online IDE Single Review'} · Engine: <strong className="text-primary uppercase">{act.languageOrProvider}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-6 font-mono text-xs">
                  <div className="text-right">
                    <span className="block text-[10px] text-secondary uppercase">Score</span>
                    <span className={`font-bold ${act.score >= 90 ? 'text-status-success' : act.score >= 75 ? 'text-status-warning' : 'text-status-critical'}`}>
                      {act.score}/100
                    </span>
                  </div>
                  <div className="text-right w-16">
                    <span className="block text-[10px] text-secondary uppercase">Findings</span>
                    <span className="text-primary font-bold">{act.issueCount}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-xs font-mono text-secondary">
              No review history recorded yet. Open the Online IDE or Project Upload tab to run your first AI review!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
