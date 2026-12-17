import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Search,
  Send,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  TEAM_EMPLOYEES,
  formatMonthLabel,
  getDefaultReviewMonth,
  getInitials,
} from '../data/team';
import { refineReviewWithAI } from '../lib/ai';
import { submitMonthlyReview } from '../lib/supabase';
import type { AIRefineResult, AuthUser, PerformanceReview } from '../types';
import { ScoreInput } from './ScoreInput';

interface ManagerDashboardProps {
  user: AuthUser;
  reviews: PerformanceReview[];
  onReviewSaved: (saved: PerformanceReview) => void;
}

export function ManagerDashboard({
  user,
  reviews,
  onReviewSaved,
}: ManagerDashboardProps) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    TEAM_EMPLOYEES[0].id
  );
  const [reviewMonth, setReviewMonth] = useState<string>(getDefaultReviewMonth());
  const [outputQuality, setOutputQuality] = useState<number>(4);
  const [attendance, setAttendance] = useState<number>(4);
  const [teamwork, setTeamwork] = useState<number>(4);
  const [comment, setComment] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('All');

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIRefineResult | null>(null);

  const selectedEmployee =
    TEAM_EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? TEAM_EMPLOYEES[0];

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(TEAM_EMPLOYEES.map((e) => e.department)))],
    []
  );

  // Reviews for the currently selected month
  const monthReviewsMap = useMemo(() => {
    const map = new Map<string, PerformanceReview>();
    for (const r of reviews) {
      if (r.review_month === reviewMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, reviewMonth]);

  // Prior reviews for the currently selected employee
  const selectedEmployeeHistory = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === selectedEmployeeId)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, selectedEmployeeId]
  );

  const filteredEmployees = useMemo(() => {
    return TEAM_EMPLOYEES.filter((emp) => {
      const matchesDept =
        deptFilter === 'All' || emp.department === deptFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.roleTitle.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [deptFilter, searchQuery]);

  // Department average chart data
  const departmentChartData = useMemo(() => {
    const groups = new Map<string, { sum: number; count: number }>();
    for (const r of reviews) {
      const prev = groups.get(r.department) ?? { sum: 0, count: 0 };
      groups.set(r.department, {
        sum: prev.sum + Number(r.overall_score),
        count: prev.count + 1,
      });
    }
    return Array.from(groups.entries()).map(([department, { sum, count }]) => ({
      department,
      avgScore: Number((sum / count).toFixed(2)),
    }));
  }, [reviews]);

  const completedCount = monthReviewsMap.size;
  const teamAverage = useMemo(() => {
    if (reviews.length === 0) return '—';
    const avg =
      reviews.reduce((acc, r) => acc + Number(r.overall_score), 0) /
      reviews.length;
    return avg.toFixed(2);
  }, [reviews]);

  const liveOverallScore = ((outputQuality + attendance + teamwork) / 3).toFixed(
    2
  );

  const handleSelectEmployee = (empId: string) => {
    setSelectedEmployeeId(empId);
    setSubmitMessage(null);
    setAiResult(null);
    setAiError(null);

    const existing = reviews.find(
      (r) => r.employee_id === empId && r.review_month === reviewMonth
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
  };

  const handleMonthChange = (nextMonth: string) => {
    setReviewMonth(nextMonth);
    setSubmitMessage(null);
    setAiResult(null);
    const existing = reviews.find(
      (r) => r.employee_id === selectedEmployeeId && r.review_month === nextMonth
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setComment(existing.comment);
    } else {
      setComment('');
    }
  };

  const handleAIRefine = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const result = await refineReviewWithAI({
        employeeName: selectedEmployee.name,
        roleTitle: selectedEmployee.roleTitle,
        department: selectedEmployee.department,
        reviewMonth: formatMonthLabel(reviewMonth),
        outputQuality,
        attendance,
        teamwork,
        draftComment:
          comment.trim() ||
          'No rough notes provided yet — draft constructive feedback aligned to the numeric scores.',
        recentReviews: selectedEmployeeHistory,
      });
      setAiResult(result);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Failed to reach Gemini AI.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setSubmitMessage({
        type: 'error',
        text: 'Please add a written comment before submitting.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitMessage(null);
    try {
      const saved = await submitMonthlyReview({
        employee_id: selectedEmployee.id,
        employee_name: selectedEmployee.name,
        department: selectedEmployee.department,
        role_title: selectedEmployee.roleTitle,
        review_month: reviewMonth,
        output_quality: outputQuality,
        attendance,
        teamwork,
        comment: comment.trim(),
        manager_name: user.name,
      });
      onReviewSaved(saved);
      setSubmitMessage({
        type: 'success',
        text: `Saved ${formatMonthLabel(reviewMonth)} check-in for ${selectedEmployee.name}.`,
      });
    } catch (err) {
      setSubmitMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save review.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {formatMonthLabel(reviewMonth)} Progress
            </span>
            <ClipboardCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {completedCount} / {TEAM_EMPLOYEES.length}
            </span>
            <span className="text-xs text-slate-500">employees reviewed</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${Math.round((completedCount / TEAM_EMPLOYEES.length) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Team Avg Score
            </span>
            <BarChart3 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {teamAverage}
            </span>
            <span className="text-xs text-slate-500">out of 5.00</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Across {reviews.length} total logged monthly check-ins
          </p>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending This Month
            </span>
            <Users className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {TEAM_EMPLOYEES.length - completedCount}
            </span>
            <span className="text-xs text-slate-500">check-ins remaining</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Select any team member on the right to score
          </p>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Monthly Review Form */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`h-11 w-11 rounded-full ${selectedEmployee.avatarColor} text-white flex items-center justify-center text-sm font-bold`}
                >
                  {getInitials(selectedEmployee.name)}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {selectedEmployee.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedEmployee.roleTitle} · {selectedEmployee.department}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <input
                  type="month"
                  value={reviewMonth}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            {/* 3 Scoring Dimensions */}
            <div className="space-y-3">
              <ScoreInput
                label="Output Quality"
                description="Accuracy, craft, timeliness, and impact of deliverables"
                value={outputQuality}
                onChange={setOutputQuality}
              />
              <ScoreInput
                label="Attendance"
                description="Punctuality, reliability, and proactive absence communication"
                value={attendance}
                onChange={setAttendance}
              />
              <ScoreInput
                label="Teamwork"
                description="Collaboration, code/design reviews, and cross-team support"
                value={teamwork}
                onChange={setTeamwork}
              />
            </div>

            {/* Live Average Strip */}
            <div className="flex items-center justify-between rounded-xl bg-indigo-50/70 px-4 py-3 border border-indigo-100">
              <span className="text-sm font-medium text-indigo-950">
                Calculated Monthly Overall Score
              </span>
              <span className="text-lg font-bold text-indigo-700">
                {liveOverallScore} / 5.00
              </span>
            </div>

            {/* Written Comment + AI Review Coach */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="review-comment"
                  className="text-sm font-semibold text-slate-900"
                >
                  Manager Written Feedback
                </label>
                <button
                  type="button"
                  onClick={handleAIRefine}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 ring-1 ring-inset ring-violet-200 hover:bg-violet-100 disabled:opacity-60 transition cursor-pointer"
                >
                  {aiLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  {aiLoading ? 'Coaching...' : 'Refine with Gemini AI'}
                </button>
              </div>

              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write rough bullet notes or full feedback (e.g., 'shipped API on time, missed 2 standups, helped onboard intern') — or click 'Refine with Gemini AI' for balanced coaching..."
                className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />

              {aiError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                  {aiError}
                </div>
              )}

              {aiResult && (
                <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-800">
                      <Wand2 className="h-3.5 w-3.5" />
                      AI Review Coach Suggestion
                    </div>
                    <button
                      type="button"
                      onClick={() => setComment(aiResult.refinedComment)}
                      className="rounded-lg bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-500 transition cursor-pointer"
                    >
                      Apply Suggestion
                    </button>
                  </div>

                  <p className="text-sm text-slate-800 leading-relaxed bg-white/80 rounded-lg p-3 border border-violet-100">
                    {aiResult.refinedComment}
                  </p>

                  {aiResult.alignmentWarning && (
                    <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Score–Comment Check:</strong>{' '}
                        {aiResult.alignmentWarning}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-violet-900">
                    <strong>1-on-1 Tip:</strong> {aiResult.coachingTip}
                  </p>
                </div>
              )}
            </div>

            {submitMessage && (
              <div
                className={`rounded-xl p-3.5 text-sm flex items-center gap-2 ${
                  submitMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {submitMessage.text}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                {monthReviewsMap.has(selectedEmployeeId)
                  ? 'Updating existing review for this month'
                  : 'Creates 1 row in Supabase performance_reviews'}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {submitting ? 'Saving...' : 'Submit Monthly Review'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: 20-Employee Roster & Department Chart */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Team Roster (20 Employees)
              </h3>
              <span className="text-xs text-slate-500">
                {formatMonthLabel(reviewMonth)}
              </span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or role..."
                  className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 bg-white focus:border-indigo-600 focus:outline-none"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 pr-1">
              {filteredEmployees.map((emp) => {
                const isSelected = emp.id === selectedEmployeeId;
                const monthReview = monthReviewsMap.get(emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => handleSelectEmployee(emp.id)}
                    className={`w-full flex items-center justify-between py-2.5 px-2.5 rounded-lg text-left transition cursor-pointer ${
                      isSelected ? 'bg-indigo-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-8 w-8 rounded-full ${emp.avatarColor} text-white flex items-center justify-center text-xs font-semibold shrink-0`}
                      >
                        {getInitials(emp.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {emp.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {emp.roleTitle} · {emp.department}
                        </p>
                      </div>
                    </div>

                    {monthReview ? (
                      <span className="ml-2 shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        {Number(monthReview.overall_score).toFixed(1)}
                      </span>
                    ) : (
                      <span className="ml-2 shrink-0 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                        Pending
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Average Chart */}
          <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200/80">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Department Average Score
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Aggregated across all logged monthly check-ins
            </p>
            <div className="h-52 w-full">
              {departmentChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={departmentChartData}
                    margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar
                      dataKey="avgScore"
                      name="Avg Score"
                      fill="#4f46e5"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Submit a review to populate department analytics
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reviews Log */}
      <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">
          Recent Monthly Reviews
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Employee</th>
                <th className="py-2.5 px-3">Month</th>
                <th className="py-2.5 px-3">Output</th>
                <th className="py-2.5 px-3">Attendance</th>
                <th className="py-2.5 px-3">Teamwork</th>
                <th className="py-2.5 px-3">Overall</th>
                <th className="py-2.5 pl-3">Comment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reviews.slice(0, 8).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900">
                      {r.employee_name}
                    </div>
                    <div className="text-xs text-slate-500">{r.department}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                    {formatMonthLabel(r.review_month)}
                  </td>
                  <td className="py-3 px-3 text-slate-700">{r.output_quality}/5</td>
                  <td className="py-3 px-3 text-slate-700">{r.attendance}/5</td>
                  <td className="py-3 px-3 text-slate-700">{r.teamwork}/5</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                      {Number(r.overall_score).toFixed(2)}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-600 max-w-md truncate">
                    {r.comment}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
