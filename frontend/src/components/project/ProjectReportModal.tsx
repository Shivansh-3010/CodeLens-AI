import React from 'react';
import { type ProjectUploadResponse } from '../../api/project';
import { ScoreCard } from '../editor/ScoreCard';
import { X, FolderGit2, ShieldCheck, Layers, FileCode2, AlertCircle } from 'lucide-react';

interface ProjectReportModalProps {
  report: ProjectUploadResponse | null;
  onClose: () => void;
}

export const ProjectReportModal: React.FC<ProjectReportModalProps> = ({ report, onClose }) => {
  if (!report) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-lg shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <FolderGit2 className="w-6 h-6 text-accent-blue" />
            <div>
              <h3 className="text-base font-bold text-primary flex items-center space-x-2">
                <span>Multi-File Project Audit Report: {report.projectName}</span>
                <span className="text-xs px-2 py-0.5 rounded font-mono bg-accent-purple/15 text-accent-purple border border-accent-purple/30">
                  {report.providerUsed}
                </span>
              </h3>
              <p className="text-xs text-secondary font-mono">
                Scanned {report.totalFilesScanned} files · Flagged {report.totalIssuesFound} total issues
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-border text-secondary hover:text-primary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Score Matrix */}
          <div className="bg-background rounded-lg border border-border overflow-hidden shadow-sm">
            <ScoreCard scores={report.overallScores} />
          </div>

          {/* Architecture Summary Section */}
          <div className="bg-surface-elevated rounded-lg p-4 border border-border space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold font-mono tracking-wider uppercase text-accent-blue">
              <Layers className="w-4 h-4" />
              <span>System Architecture & Structural Analysis</span>
            </div>
            <p className="text-xs text-primary leading-relaxed font-sans whitespace-pre-wrap">
              {report.architectureSummary}
            </p>
          </div>

          {/* Dependency & Descriptor Audit Section */}
          <div className="bg-surface-elevated rounded-lg p-4 border border-border space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold font-mono tracking-wider uppercase text-status-success">
              <ShieldCheck className="w-4 h-4" />
              <span>Dependency Descriptor Audit (pom.xml / package.json / requirements.txt)</span>
            </div>
            <div className="bg-background p-3 rounded border border-border/80 font-mono text-xs text-secondary whitespace-pre-wrap">
              {report.dependencyAudit || 'No explicit security risks or outdated dependencies identified in root descriptors.'}
            </div>
          </div>

          {/* Scanned Module Breakdown */}
          {report.fileReviews && report.fileReviews.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-xs font-bold font-mono tracking-wider uppercase text-secondary">
                <FileCode2 className="w-4 h-4" />
                <span>Key Audited Source Modules ({report.fileReviews.length})</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {report.fileReviews.map((fileRev, idx) => (
                  <div key={idx} className="bg-background border border-border rounded p-3 flex flex-col justify-between space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-primary truncate max-w-[200px]" title={fileRev.filePath}>
                        {fileRev.filePath}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-accent-blue/10 text-accent-blue border border-accent-blue/20 uppercase">
                        {fileRev.language}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs font-mono text-secondary pt-1 border-t border-border/50">
                      <span>Score: <strong className="text-status-success">{fileRev.scores.overallScore}/100</strong></span>
                      <span className="flex items-center space-x-1 text-status-warning">
                        <AlertCircle className="w-3 h-3" />
                        <span>{fileRev.issues.length} issues</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border bg-surface-elevated flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-accent-blue text-white rounded text-xs font-medium hover:bg-accent-blue/90 transition-colors shadow-sm"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
};
