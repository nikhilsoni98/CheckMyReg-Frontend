import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

export default function LoginPage() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useDocumentMeta({
    lang: 'en',
    title: 'Administrator Sign In — CheckMyReg',
    robots: 'noindex, nofollow',
  });

  if (!loading && admin) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both administrator username and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      if (err.status === 429) {
        setError('Too many failed sign-in attempts. Please wait and try again later.');
      } else {
        setError(err.message || 'Invalid administrator credentials.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-12"
      lang="en"
    >
      <div className="w-full max-w-md admin-card overflow-hidden">
        <div className="bg-maroon-700 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-white shadow-sm">
              <BrandLogo size={28} />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">
                CheckMyReg
              </h1>
              <p className="text-xs text-maroon-100">
                Single Administrator Console
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-500 uppercase tracking-wider">
            <Lock className="h-3.5 w-3.5 text-maroon-700" />
            <span>Authorized Access Only</span>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="username" className="admin-label">
              Administrator Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="password" className="admin-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="admin-input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-2.5"
          >
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>

          <p className="pt-2 text-center text-[11px] text-stone-500">
            CheckMyReg single-administrator portal. Public registration is disabled.
          </p>
        </form>
      </div>
    </div>
  );
}
