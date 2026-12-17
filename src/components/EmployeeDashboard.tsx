import { useMemo, useState } from 'react';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquareText,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMonthLabel } from '../data/team';
import { generateGrowthInsights } from '../lib/ai';
import type {
  AIGrowthInsightResult,
  AuthUser,
  PerformanceReview,
} from '../types';

interface EmployeeDashboardProps {
  user: AuthUser;
  reviews: PerformanceReview[];
}

export function EmployeeDashboard({ user, reviews }: EmployeeDashboardProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [insights, setInsights] = useState<AIGrowthInsightResult | null>(null);

  const sortedNewestFirst = useMemo(
    () =>
      [...reviews].sort((a, b) =>
        b.review_month.localeCompare(a.review_month)
      ),
    [reviews]
  );

  const chartData = useMemo(
    () =>
      [...reviews]
        .sort((a, b) => a.review_month.localeCompare(b.review_month))
        .map((r) => ({
          month: formatMonthLabel(r.review_month),
          'Output Quality': r.output_quality,
          Attendance: r.attendance,
          Teamwork: r.teamwork,
        })),
    [reviews]
  );

  const latest = sortedNewestFirst[0] ?? null;

  const averageOverall = useMemo(() => {
    if (reviews.length === 0) return '—';
    const sum = reviews.reduce((acc, r) => acc + Number(r.overall_score), 0);
    return (sum / reviews.length).toFixed(2);
  }, [reviews]);

  const handleGenerateInsights = async () => {
    if (sortedNewestFirst.length === 0) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const result = await generateGrowthInsights({
        employeeName: user.name,
        roleTitle: user.title,
        department: user.department ?? 'General',
        reviews: sortedNewestFirst,
      });
      setInsights(result);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Failed to generate AI insights.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Personal KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Latest Overall
            </span>
            <Award className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {latest ? Number(latest.overall_score).toFixed(2) : '—'}
            </span>
            <span className="text-xs text-slate-500">/ 5.00</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {latest
              ? `From ${formatMonthLabel(latest.review_month)} check-in`
              : 'No reviews yet'}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Career Average
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {averageOverall}
            </span>
            <span className="text-xs text-slate-500">
              across {reviews.length} review{reviews.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Output, Attendance & Teamwork
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80 sm:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Latest Dimension Breakdown
          </span>
          {latest ? (
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-xs text-slate-500">Output Quality</p>
                <p className="mt-1 text-lg font-bold text-indigo-700">
                  {latest.output_quality}/5
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-xs text-slate-500">Attendance</p>
                <p className="mt-1 text-lg font-bold text-emerald-700">
                  {latest.attendance}/5
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-xs text-slate-500">Teamwork</p>
                <p className="mt-1 text-lg font-bold text-violet-700">
                  {latest.teamwork}/5
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              Your manager hasn&apos;t logged a monthly check-in for you yet.
            </p>
          )}
        </div>
      </div>

      {/* Chart + AI Growth Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
          <h2 className="text-sm font-semibold text-slate-900">
            Monthly Score Trajectory
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Your 1–5 ratings across Output Quality, Attendance, and Teamwork
          </p>
          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 5, right: 16, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="Output Quality"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Attendance"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Teamwork"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Score trend will appear once at least one review is submitted.
              </div>
            )}
          </div>
        </div>

        {/* AI Growth Insights Card */}
        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-violet-50/80 via-white to-indigo-50/60 p-6 shadow-xs ring-1 ring-violet-200/80 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-violet-600 text-white flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    AI Growth Insights
                  </h2>
                  <p className="text-xs text-slate-500">
                    Powered by Google Gemini
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGenerateInsights}
                disabled={aiLoading || sortedNewestFirst.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50 transition cursor-pointer"
              >
                {aiLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {aiLoading ? 'Analyzing...' : 'Analyze My Growth'}
              </button>
            </div>

            {aiError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                {aiError}
              </div>
            )}

            {insights ? (
              <div className="space-y-3 text-sm">
                <p className="text-slate-700 leading-relaxed bg-white/80 rounded-xl p-3 border border-violet-100">
                  {insights.summary}
                </p>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1.5">
                    Key Strengths
                  </p>
                  <ul className="space-y-1">
                    {insights.strengths.map((s, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
                    Next-Month Focus
                  </p>
                  <p className="flex items-start gap-2 text-xs text-slate-800 bg-amber-50/70 rounded-lg p-2.5 border border-amber-200/70">
                    <Target className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{insights.focusArea}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 mb-1.5">
                    Action Plan
                  </p>
                  <ul className="space-y-1 list-disc list-inside text-xs text-slate-700">
                    {insights.actionItems.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-violet-200 bg-white/60 p-5 text-center text-xs text-slate-600">
                Click <strong>Analyze My Growth</strong> to synthesize your
                monthly scores and manager comments into personalized strengths
                and next-month action items.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Personal Feedback Timeline */}
      <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Performance & Feedback Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Chronological record of your monthly check-ins
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            <CalendarDays className="h-3.5 w-3.5" />
            {sortedNewestFirst.length} Check-In
            {sortedNewestFirst.length === 1 ? '' : 's'}
          </span>
        </div>

        {sortedNewestFirst.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
            No monthly reviews have been recorded for {user.name} yet. Switch to
            the Manager role to submit your first check-in.
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {sortedNewestFirst.map((review) => (
              <div key={review.id} className="relative">
                <span className="absolute -left-6 top-1.5 h-5 w-5 rounded-full bg-indigo-600 ring-4 ring-white flex items-center justify-center">
                  <span className="h-2 w-2 rounded-full bg-white" />
                </span>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 hover:bg-white transition">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-slate-900">
                        {formatMonthLabel(review.review_month)}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                        Overall {Number(review.overall_score).toFixed(2)} / 5
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        Reviewed by {review.manager_name} ·{' '}
                        {new Date(review.created_at).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
                      Output Quality:{' '}
                      <strong className="ml-1 text-indigo-700">
                        {review.output_quality}/5
                      </strong>
                    </span>
                    <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
                      Attendance:{' '}
                      <strong className="ml-1 text-emerald-700">
                        {review.attendance}/5
                      </strong>
                    </span>
                    <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200">
                      Teamwork:{' '}
                      <strong className="ml-1 text-violet-700">
                        {review.teamwork}/5
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-lg bg-white p-3.5 border border-slate-200/80">
                    <MessageSquareText className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {review.comment}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
