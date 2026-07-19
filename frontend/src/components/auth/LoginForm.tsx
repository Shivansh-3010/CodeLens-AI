import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Code2, Lock, User, AlertCircle } from 'lucide-react';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const { login, isLoading, error } = useAuthStore();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ usernameOrEmail, password });
    } catch (err) {
      // Error handled in store
    }
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-8 max-w-md w-full shadow-2xl space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue">
          <Code2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-primary">Welcome to CodeLens AI</h1>
        <p className="text-xs text-secondary">
          Interactive AI Code Review Platform · 100% Free & Open Source
        </p>
      </div>

      {error && (
        <div className="bg-status-critical/10 border border-status-critical/30 rounded p-3 flex items-center space-x-2 text-status-critical text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-primary mb-1">Username or Email</label>
          <div className="relative">
            <User className="w-4 h-4 text-secondary absolute left-3 top-3" />
            <input
              type="text"
              value={usernameOrEmail}
              onChange={(e) => setUsernameOrEmail(e.target.value)}
              placeholder="e.g. admin or dev@company.com"
              required
              className="w-full bg-surface-elevated border border-border rounded pl-9 pr-3 py-2 text-primary text-sm focus:outline-none focus:border-accent-blue transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-primary mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-secondary absolute left-3 top-3" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-surface-elevated border border-border rounded pl-9 pr-3 py-2 text-primary text-sm focus:outline-none focus:border-accent-blue transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2.5 bg-accent-blue hover:bg-accent-blue/90 text-white font-medium rounded text-sm transition-colors shadow-lg disabled:opacity-50"
        >
          {isLoading ? 'Signing in...' : 'Sign In to IDE'}
        </button>
      </form>

      <div className="text-center text-xs text-secondary pt-2 border-t border-border">
        <span>Don't have an account? </span>
        <button
          onClick={onSwitchToRegister}
          className="text-accent-blue hover:underline font-medium"
        >
          Create one now (Free)
        </button>
      </div>
    </div>
  );
};
