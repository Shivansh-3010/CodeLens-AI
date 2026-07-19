import React from 'react';
import { type ScoreDto } from '../../api/review';
import { ShieldAlert, Zap, Code, Layout, Award } from 'lucide-react';

interface ScoreCardProps {
  scores: ScoreDto;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({ scores }) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-status-success border-status-success/30 bg-status-success/10';
    if (score >= 70) return 'text-status-warning border-status-warning/30 bg-status-warning/10';
    return 'text-status-critical border-status-critical/30 bg-status-critical/10';
  };

  return (
    <div className="p-3 border-t border-border bg-surface-elevated space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold font-mono tracking-wider uppercase text-primary flex items-center space-x-1.5">
          <Award className="w-3.5 h-3.5 text-accent-blue" />
          <span>Quality Metrics</span>
        </span>
        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${getScoreColor(scores.overallScore)}`}>
          Overall: {scores.overallScore}/100
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-xs">
        <div className="bg-background p-2 rounded border border-border flex justify-between items-center" title="Security & Vulnerabilities">
          <span className="text-secondary flex items-center space-x-1">
            <ShieldAlert className="w-3 h-3 text-status-critical" />
            <span className="text-[11px]">Security</span>
          </span>
          <span className={`font-mono font-bold ${scores.securityScore >= 80 ? 'text-status-success' : 'text-status-warning'}`}>
            {scores.securityScore}
          </span>
        </div>

        <div className="bg-background p-2 rounded border border-border flex justify-between items-center" title="Runtime & Algorithm Speed">
          <span className="text-secondary flex items-center space-x-1">
            <Zap className="w-3 h-3 text-status-warning" />
            <span className="text-[11px]">Speed</span>
          </span>
          <span className={`font-mono font-bold ${scores.performanceScore >= 80 ? 'text-status-success' : 'text-status-warning'}`}>
            {scores.performanceScore}
          </span>
        </div>

        <div className="bg-background p-2 rounded border border-border flex justify-between items-center" title="Clean Code & Readability">
          <span className="text-secondary flex items-center space-x-1">
            <Code className="w-3 h-3 text-accent-blue" />
            <span className="text-[11px]">Cleanliness</span>
          </span>
          <span className="font-mono font-bold text-accent-blue">{scores.cleanCodeScore}</span>
        </div>

        <div className="bg-background p-2 rounded border border-border flex justify-between items-center" title="SOLID & Design Patterns">
          <span className="text-secondary flex items-center space-x-1">
            <Layout className="w-3 h-3 text-accent-purple" />
            <span className="text-[11px]">Architecture</span>
          </span>
          <span className="font-mono font-bold text-accent-purple">{scores.designPatternScore}</span>
        </div>
      </div>
    </div>
  );
};
