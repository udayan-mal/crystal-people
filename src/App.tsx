import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Database,
  Loader2,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { LoginView } from './components/LoginView';
import { ManagerDashboard } from './components/ManagerDashboard';
import { getInitials } from './data/team';
import {
  fetchAllReviews,
  fetchEmployeeReviews,
  isSupabaseConfigured,
} from './lib/supabase';
import type { AuthUser, PerformanceReview } from './types';

export function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<
    'checking' | 'connected' | 'error' | 'demo'
  >(isSupabaseConfigured ? 'checking' : 'demo');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async (activeUser: AuthUser) => {
    setLoading(true);
    setError(null);
    if (isSupabaseConfigured) {
      setConnectionStatus('checking');
    }
    try {
      const result =
        activeUser.role === 'manager'
          ? await fetchAllReviews()
          : await fetchEmployeeReviews(activeUser.id);
      setReviews(result.reviews);
      setConnectionStatus(result.source === 'supabase' ? 'connected' : 'demo');
    } catch (err) {
      setConnectionStatus('error');
      setError(
        err instanceof Error ? err.message : 'Unable to load review records.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadReviews(user);
    }
  }, [user, loadReviews]);

  const handleReviewSaved = (saved: PerformanceReview) => {
    setReviews((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.employee_id === saved.employee_id &&
          r.review_month === saved.review_month
      );
      if (idx >= 0) {
        return prev.map((r, i) => (i === idx ? saved : r));
      }
      return [saved, ...prev];
    });
  };

  if (!user) {
    return (
      <LoginView
        onLogin={(selected) => setUser(selected)}
        isSupabaseConnected={isSupabaseConfigured}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  Crystal People
                </span>
                <span className="hidden sm:inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                  {user.role === 'manager' ? 'Manager View' : 'Employee View'}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Monthly Performance Check-Ins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                connectionStatus === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                  : connectionStatus === 'error'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                    : connectionStatus === 'checking'
                      ? 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-300/60'
                      : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20'
              }`}
            >
              <Database className="h-3 w-3" />
              {connectionStatus === 'connected'
                ? 'Supabase Connected'
                : connectionStatus === 'error'
                  ? 'Supabase Error'
                  : connectionStatus === 'checking'
                    ? 'Connecting...'
                    : 'Local Demo Mode'}
            </span>

            <button
              type="button"
              onClick={() => void loadReviews(user)}
              disabled={loading}
              title="Refresh reviews"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-semibold">
                {getInitials(user.name)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-900 leading-tight">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 leading-tight">
                  {user.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setUser(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Switch Role</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {connectionStatus === 'demo' && (
          <div className="mb-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Local Demo Mode:</strong> Add{' '}
              <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              to <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">.env.local</code>{' '}
              to persist directly to Supabase.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading && reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            <p className="text-sm">Loading performance check-ins...</p>
          </div>
        ) : user.role === 'manager' ? (
          <ManagerDashboard
            user={user}
            reviews={reviews}
            onReviewSaved={handleReviewSaved}
          />
        ) : (
          <EmployeeDashboard user={user} reviews={reviews} />
        )}
      </main>
    </div>
  );
}

export default App;
