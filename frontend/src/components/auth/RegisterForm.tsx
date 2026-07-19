import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Code2, Lock, User, Mail, AlertCircle } from 'lucide-react';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const { register, isLoading, error } = useAuthStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ username, email, password, fullName });
    } catch (err) {
      // Error handled in store
    }
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-8 max-w-md w-full shadow-2xl space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-full bg-status-success/10 border border-status-success/20 text-status-success">
          <Code2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold font-mono tracking-tight text-primary">Create Free Account</h1>
        <p className="text-xs text-secondary">
          First registered user automatically gains Admin system privileges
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
          <label className="block text-xs font-semibold text-primary mb-1">Username</label>
          <div className="relative">
            <User className="w-4 h-4 text-secondary absolute left-3 top-3" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. jdoe"
              required
              className="w-full bg-surface-elevated border border-border rounded pl-9 pr-3 py-2 text-primary text-sm focus:outline-none focus:border-status-success transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-primary mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-secondary absolute left-3 top-3" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. dev@company.com"
              required
              className="w-full bg-surface-elevated border border-border rounded pl-9 pr-3 py-2 text-primary text-sm focus:outline-none focus:border-status-success transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-primary mb-1">Full Name (Optional)</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. John Doe"
            className="w-full bg-surface-elevated border border-border rounded px-3 py-2 text-primary text-sm focus:outline-none focus:border-status-success transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-primary mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-secondary absolute left-3 top-3" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              required
              minLength={6}
              className="w-full bg-surface-elevated border border-border rounded pl-9 pr-3 py-2 text-primary text-sm focus:outline-none focus:border-status-success transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-2.5 bg-status-success hover:bg-status-success/90 text-white font-medium rounded text-sm transition-colors shadow-lg disabled:opacity-50"
        >
          {isLoading ? 'Creating Account...' : 'Get Started'}
        </button>
      </form>

      <div className="text-center text-xs text-secondary pt-2 border-t border-border">
        <span>Already have an account? </span>
        <button
          onClick={onSwitchToLogin}
          className="text-status-success hover:underline font-medium"
        >
          Sign In
        </button>
      </div>
    </div>
  );
};
