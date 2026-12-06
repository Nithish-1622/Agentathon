import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';
import { extractApiError } from '../../services/apiClient';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, login } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-professional-font relative flex min-h-screen items-center justify-center bg-[#000000] px-5 py-12 text-white selection:bg-[#dc2626]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_60%_at_20%_20%,rgba(220,38,38,0.14),transparent_65%),radial-gradient(ellipse_70%_55%_at_80%_80%,rgba(185,28,28,0.12),transparent_65%)]"
      />

      <div className="relative z-10 w-full max-w-md border border-white/15 bg-[#0a0a0b] p-7 shadow-2xl sm:p-8">
        <div className="flex flex-col items-start gap-3 border-b border-white/10 pb-5">
          <img
            src="/images/agentathon-logo.png"
            alt="AI Agentathon"
            className="h-8 w-auto max-w-full object-contain"
          />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400">
              Restricted Access
            </p>
            <h1 className="font-heading text-xl font-bold text-white">Agentathon Admin Portal</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="border border-red-500/70 bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-red-200"
            >
              {errorMessage}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-300">
              Admin Email <span className="text-[#dc2626]">*</span>
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@sece.ac.in"
              required
              className="h-11 w-full border border-white/15 bg-black px-3.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#dc2626] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-300">
              Password <span className="text-[#dc2626]">*</span>
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                required
                className="h-11 w-full border border-white/15 bg-black pl-3.5 pr-11 text-sm text-white placeholder:text-neutral-500 focus:border-[#dc2626] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-neutral-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 border border-[#dc2626] bg-[#dc2626] text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#b91c1c] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Sign In to Admin Dashboard</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-neutral-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>Protected by Supabase Auth, active admin verification &amp; HTTP-only session cookies.</span>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
