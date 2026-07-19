import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { FolderGit2, UploadCloud, CheckCircle2, FileCode, ShieldAlert, Cpu, History, AlertTriangle, Play, GitBranch, Key } from 'lucide-react';
import { projectApi, type ProjectUploadResponse } from '../api/project';
import { ProjectReportModal } from '../components/project/ProjectReportModal';

export const ProjectsPage: React.FC = () => {
  const { user } = useAuthStore();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string>('OLLAMA');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<'ZIP' | 'GITHUB'>('ZIP');
  const [githubUrl, setGithubUrl] = useState('');
  const [githubToken, setGithubToken] = useState('');
  
  const [history, setHistory] = useState<ProjectUploadResponse[]>([]);
  const [activeReport, setActiveReport] = useState<ProjectUploadResponse | null>(null);

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await projectApi.getHistory();
      if (res.success && res.data) {
        setHistory(res.data);
      }
    } catch (ignored) {}
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (f.name.endsWith('.zip')) {
        setSelectedFile(f);
        setUploadError(null);
      } else {
        setUploadError('Only .zip archives containing project source code are supported.');
      }
    }
  };

  const handleStartReview = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('provider', selectedProvider);

    try {
      const res = await projectApi.uploadProject(formData);
      if (res.success && res.data) {
        setActiveReport(res.data);
        fetchHistory();
        setSelectedFile(null);
      } else {
        setUploadError('Failed to complete project review.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error processing project archive. Ensure ZIP is within size limits.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartGithubReview = async () => {
    if (!githubUrl) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const res = await projectApi.scanGithubRepo(githubUrl, githubToken, selectedProvider);
      if (res.success && res.data) {
        setActiveReport(res.data);
        fetchHistory();
        setGithubUrl('');
        setGithubToken('');
      } else {
        setUploadError('Failed to complete project review.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Error processing GitHub repository.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col space-y-6 overflow-y-auto max-w-5xl mx-auto w-full p-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold font-mono tracking-tight text-primary flex items-center space-x-2">
            <FolderGit2 className="w-6 h-6 text-accent-blue" />
            <span>Project Upload & Holistic Review</span>
          </h1>
          <p className="text-xs text-secondary mt-1">
            Upload a ZIP archive or drop your complete codebase. AI inspects all files together for cross-file bugs, circular dependencies, layer violations, and security risks.
          </p>
        </div>
        <div className="flex flex-col items-end space-y-1.5">
          <span className={`text-xs font-mono font-bold px-3 py-1 rounded border ${
            isAdmin
              ? 'bg-status-info/15 text-status-info border-status-info/30'
              : 'bg-surface-elevated text-secondary border-border'
          }`}>
            {isAdmin ? '🛡️ Admin: Unlimited Quota' : '📦 Quota: 50MB / 500 Files'}
          </span>
          <div className="flex items-center space-x-1.5 px-2 py-0.5 bg-background border border-border rounded text-xs text-secondary">
            <Cpu className="w-3.5 h-3.5 text-accent-blue" />
            <span className="text-[10px] font-mono uppercase">Model:</span>
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="bg-transparent text-primary font-mono text-xs focus:outline-none cursor-pointer"
            >
              <option value="OLLAMA">Ollama (Local Free)</option>
              <option value="OPENAI">OpenAI GPT-4o</option>
              <option value="GEMINI">Google Gemini 3.5 Flash</option>
              <option value="CLAUDE">Anthropic Claude 3.5</option>
            </select>
          </div>
        </div>
      </div>

      {/* Upload Error Alert */}
      {uploadError && (
        <div className="p-3 bg-status-critical/15 border border-status-critical/30 rounded-lg flex items-center space-x-2 text-status-critical text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Mode Toggle */}
      <div className="flex items-center space-x-4 border-b border-border mb-4">
        <button
          onClick={() => setUploadMode('ZIP')}
          className={`pb-2 px-1 text-sm font-medium transition-colors ${
            uploadMode === 'ZIP' ? 'border-b-2 border-accent-blue text-accent-blue' : 'text-secondary hover:text-primary'
          }`}
        >
          <div className="flex items-center space-x-2">
            <UploadCloud className="w-4 h-4" />
            <span>Upload ZIP</span>
          </div>
        </button>
        <button
          onClick={() => setUploadMode('GITHUB')}
          className={`pb-2 px-1 text-sm font-medium transition-colors ${
            uploadMode === 'GITHUB' ? 'border-b-2 border-accent-blue text-accent-blue' : 'text-secondary hover:text-primary'
          }`}
        >
          <div className="flex items-center space-x-2">
            <GitBranch className="w-4 h-4" />
            <span>GitHub Repository</span>
          </div>
        </button>
      </div>

      {uploadMode === 'ZIP' ? (
        <>
          <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-all flex flex-col items-center justify-center space-y-4 ${
          dragActive
            ? 'border-accent-blue bg-accent-blue/10 scale-[1.01]'
            : 'border-border bg-surface hover:border-secondary hover:bg-surface-elevated'
        }`}
      >
        <div className="p-4 rounded-full bg-surface-elevated border border-border text-accent-blue shadow-inner">
          <UploadCloud className="w-10 h-10 animate-bounce" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-primary">
            {selectedFile ? selectedFile.name : 'Drag & Drop your project ZIP here'}
          </h3>
          <p className="text-xs text-secondary">
            or click to browse from your computer (.zip archive containing Spring Boot, React, Node, or Python codebase)
          </p>
        </div>

        {selectedFile && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded bg-status-success/15 border border-status-success/30 text-status-success text-xs font-mono font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>Ready for analysis: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
          </div>
        )}

        <label className="px-5 py-2 bg-accent-blue hover:bg-accent-blue/90 text-white font-medium rounded-lg text-xs cursor-pointer shadow-md transition-transform hover:-translate-y-0.5">
          <span>{selectedFile ? 'Select Different ZIP' : 'Browse ZIP File'}</span>
          <input
            type="file"
            accept=".zip"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                if (f.name.endsWith('.zip')) {
                  setSelectedFile(f);
                  setUploadError(null);
                } else {
                  setUploadError('Please select a valid .zip file archive.');
                }
              }
            }}
            className="hidden"
          />
        </label>
      </div>

        {selectedFile && (
          <div className="flex justify-end">
            <button
              onClick={handleStartReview}
              disabled={isUploading}
              className="px-6 py-2.5 bg-status-success hover:bg-status-success/90 disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-lg flex items-center space-x-2 transition-all cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Cpu className="w-4 h-4 animate-spin" />
                  <span>Extracting & Auditing Multi-File Architecture...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Holistic Project Review Now</span>
                </>
              )}
            </button>
          </div>
        )}
        </>
      ) : (
        <div className="p-6 bg-surface-elevated border border-border rounded-xl space-y-5">
          <div>
            <label className="block text-sm font-semibold text-primary mb-1">GitHub Repository URL</label>
            <div className="relative">
              <GitBranch className="absolute left-3 top-2.5 w-5 h-5 text-secondary" />
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/facebook/react"
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-primary text-sm focus:outline-none focus:border-accent-blue"
              />
            </div>
            <p className="text-xs text-secondary mt-1">Enter a public or private GitHub repository URL. It will scan the default branch.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-primary mb-1">Personal Access Token (Optional)</label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 w-5 h-5 text-secondary" />
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-primary text-sm focus:outline-none focus:border-accent-blue"
              />
            </div>
            <p className="text-xs text-secondary mt-1">Required ONLY for private repositories. We do not store this token.</p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleStartGithubReview}
              disabled={isUploading || !githubUrl}
              className="px-6 py-2.5 bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-lg flex items-center space-x-2 transition-all cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Cpu className="w-4 h-4 animate-spin" />
                  <span>Downloading & Auditing Repository...</span>
                </>
              ) : (
                <>
                  <GitBranch className="w-4 h-4 fill-current" />
                  <span>Scan GitHub Repository</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Recent Audit History */}
      {history.length > 0 && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center space-x-2 text-xs font-bold font-mono uppercase text-secondary">
            <History className="w-4 h-4" />
            <span>Recent Project Audits</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {history.map((h) => (
              <div
                key={h.id}
                onClick={() => setActiveReport(h)}
                className="bg-surface border border-border rounded-lg p-3.5 hover:border-accent-blue/50 transition-all cursor-pointer flex flex-col justify-between space-y-2.5 shadow-sm group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-primary group-hover:text-accent-blue transition-colors">
                    {h.projectName}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-elevated border border-border text-secondary">
                    {h.providerUsed}
                  </span>
                </div>
                
                <p className="text-[11px] text-secondary line-clamp-2 font-sans">
                  {h.architectureSummary}
                </p>

                <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-border/60">
                  <span>Scanned: {h.totalFilesScanned} files</span>
                  <span className="text-status-success font-bold">Score: {h.overallScores.overallScore}/100</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* What Holistic Review Checks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
        <div className="bg-surface border border-border rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2 text-accent-blue font-bold text-xs">
            <FileCode className="w-4 h-4" />
            <span>Cross-File Architecture</span>
          </div>
          <p className="text-xs text-secondary leading-relaxed">
            Detects when controllers bypass service layers and talk directly to repositories, circular references, and God classes across modules.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2 text-status-critical font-bold text-xs">
            <ShieldAlert className="w-4 h-4" />
            <span>Deep Security Audit</span>
          </div>
          <p className="text-xs text-secondary leading-relaxed">
            Scans all config files (`application.yml`, `.env`), controllers, and DAOs for exposed credentials, SQL injection, and unprotected CORS.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-lg p-4 space-y-2">
          <div className="flex items-center space-x-2 text-status-warning font-bold text-xs">
            <Cpu className="w-4 h-4" />
            <span>Dependency Health</span>
          </div>
          <p className="text-xs text-secondary leading-relaxed">
            Automatically parses `pom.xml`, `build.gradle`, `requirements.txt`, or `package.json` to highlight vulnerable libraries and outdated dependencies.
          </p>
        </div>
      </div>

      {/* Modal Report */}
      <ProjectReportModal
        report={activeReport}
        onClose={() => setActiveReport(null)}
      />
    </div>
  );
};
